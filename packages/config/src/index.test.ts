import { describe, expect, it } from "vitest";
import { parseRedisConnectionOptions, parseServerEnv, parseWorkerEnv } from "./index.js";

describe("parseServerEnv", () => {
  it("validates required server configuration and applies safe defaults", () => {
    const env = parseServerEnv({
      DATABASE_URL: "postgresql://postgres:postgres@localhost:15432/booker_ops",
      SESSION_SECRET: "test-session-secret-with-more-than-32-characters",
    });

    expect(env.NODE_ENV).toBe("development");
    expect(env.API_PORT).toBe(4000);
    expect(env.STAFF_WEB_ORIGIN).toBe("http://localhost:3000");
    expect(env.CLIENT_WEB_ORIGIN).toBe("http://localhost:3001");
    expect(env.ADMIN_WEB_ORIGIN).toBe("http://localhost:3002");
    expect(env.REDIS_URL).toBe("redis://127.0.0.1:6379");
  });
});

describe("parseWorkerEnv", () => {
  it("applies default Redis URL and parses connection options", () => {
    const env = parseWorkerEnv({});
    expect(env.REDIS_URL).toBe("redis://127.0.0.1:6379");
    expect(env.WORKER_CONCURRENCY).toBe(5);
    expect(parseRedisConnectionOptions("redis://127.0.0.1:6379/2")).toEqual({
      host: "127.0.0.1",
      port: 6379,
      db: 2,
    });
  });
});
