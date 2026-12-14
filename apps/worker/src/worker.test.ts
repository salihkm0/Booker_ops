import { describe, expect, it } from "vitest";
import { WORKER_QUEUE_NAME } from "./worker";

describe("worker configuration", () => {
  it("defines the foundation queue name", () => {
    expect(WORKER_QUEUE_NAME).toBe("booker-ops-foundation");
  });
});
