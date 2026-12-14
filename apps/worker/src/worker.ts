import { Worker } from "bullmq";
import IORedis from "ioredis";
import { parseRedisConnectionOptions, parseWorkerEnv } from "@booker-ops/config";
import type { HealthPayload } from "@booker-ops/contracts";
import { createPrismaClient } from "@booker-ops/db";

export const WORKER_QUEUE_NAME = "booker-ops-foundation";

export type WorkerHandle = {
  shutdown: () => Promise<void>;
  health: HealthPayload;
};

/** Start the BullMQ foundation worker and await Redis readiness. */
export async function startWorker(
  env: NodeJS.ProcessEnv = process.env,
): Promise<WorkerHandle> {
  const config = parseWorkerEnv(env);
  const redisOptions = parseRedisConnectionOptions(config.REDIS_URL);

  const connection = new IORedis({
    ...redisOptions,
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    retryStrategy: (times) => Math.min(times * 200, 2000),
  });

  connection.on("error", (error) => {
    console.error(
      JSON.stringify({
        service: "worker",
        event: "redis_error",
        message: error.message,
      }),
    );
  });

  // Server-only Prisma client factory verified in worker package boundary;
  // eager database connection is deferred until job processors need persistence.
  void createPrismaClient;

  const worker = new Worker(
    WORKER_QUEUE_NAME,
    async () => {
      return Promise.resolve({ ok: true });
    },
    {
      connection,
      concurrency: config.WORKER_CONCURRENCY,
    },
  );

  worker.on("error", (error) => {
    console.error(
      JSON.stringify({
        service: "worker",
        event: "worker_error",
        message: error.message,
      }),
    );
  });

  try {
    await worker.waitUntilReady();
  } catch (error) {
    await worker.close().catch(() => undefined);
    connection.disconnect();
    throw error;
  }

  const health: HealthPayload = {
    status: "ok",
    service: "worker",
    timestamp: new Date().toISOString(),
  };

  console.log(
    JSON.stringify({
      ...health,
      queue: WORKER_QUEUE_NAME,
      redisHost: redisOptions.host,
      redisPort: redisOptions.port,
      event: "ready",
    }),
  );

  let closed = false;
  const shutdown = async () => {
    if (closed) return;
    closed = true;
    await worker.close();
    if (connection.status !== "end") {
      await connection.quit().catch(() => {
        connection.disconnect();
      });
    }
    console.log(
      JSON.stringify({
        service: "worker",
        queue: WORKER_QUEUE_NAME,
        event: "shutdown_complete",
      }),
    );
  };

  return { shutdown, health };
}
