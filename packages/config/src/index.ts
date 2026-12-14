import { z } from "zod";

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),
  TEST_DATABASE_URL: z.string().url().optional(),
  REDIS_URL: z.string().url().default("redis://127.0.0.1:6379"),
  SESSION_SECRET: z.string().min(32),
  API_PORT: z.coerce.number().int().positive().default(4000),
  STAFF_WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  CLIENT_WEB_ORIGIN: z.string().url().default("http://localhost:3001"),
  ADMIN_WEB_ORIGIN: z.string().url().default("http://localhost:3002"),
  CORS_ORIGINS: z.string().optional(),
  WEB_ORIGIN: z.string().url().optional(),
  SECURITY_CONTACT: z.string().default("security@bookerops.local"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(env: NodeJS.ProcessEnv): ServerEnv {
  return serverEnvSchema.parse(env);
}

export const workerEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  REDIS_URL: z.string().url().default("redis://127.0.0.1:6379"),
  WORKER_CONCURRENCY: z.coerce.number().int().positive().default(5),
  DATABASE_URL: z.string().url().optional(),
});

export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export function parseWorkerEnv(env: NodeJS.ProcessEnv): WorkerEnv {
  return workerEnvSchema.parse(env);
}

export type RedisConnectionOptions = {
  host: string;
  port: number;
  username?: string;
  password?: string;
  db?: number;
};

/** Parse a Redis connection URL into BullMQ/ioredis options. */
export function parseRedisConnectionOptions(redisUrl: string): RedisConnectionOptions {
  const parsed = new URL(redisUrl);
  const options: RedisConnectionOptions = {
    host: parsed.hostname || "127.0.0.1",
    port: parsed.port ? Number(parsed.port) : 6379,
  };
  if (parsed.username) options.username = decodeURIComponent(parsed.username);
  if (parsed.password) options.password = decodeURIComponent(parsed.password);
  const dbSegment = parsed.pathname.replace(/^\//, "");
  if (dbSegment) {
    const db = Number(dbSegment);
    if (!Number.isNaN(db)) options.db = db;
  }
  return options;
}

/** Resolve allowed CORS origins for Booker Ops web surfaces. */
export function resolveCorsOrigins(env: NodeJS.ProcessEnv): string[] {
  const configured = env.CORS_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (configured && configured.length > 0) return configured;

  const origins = [
    env.STAFF_WEB_ORIGIN ?? "http://localhost:3000",
    env.CLIENT_WEB_ORIGIN ?? "http://localhost:3001",
    env.ADMIN_WEB_ORIGIN ?? "http://localhost:3002",
  ];
  if (env.WEB_ORIGIN && !origins.includes(env.WEB_ORIGIN)) {
    origins.push(env.WEB_ORIGIN);
  }
  return origins;
}
