import { describe, expect, it } from "vitest";
import { healthPayloadSchema, normalizeSlug, slugSchema } from "./index.js";

describe("contracts", () => {
  it("normalizes tenant slugs", () => {
    expect(normalizeSlug(" Booker Ops Firm! ")).toBe("booker-ops-firm");
  });

  it("rejects invalid slugs", () => {
    expect(slugSchema.safeParse("Bad Slug").success).toBe(false);
  });

  it("validates health response payloads", () => {
    const parsed = healthPayloadSchema.parse({
      status: "ok",
      service: "api",
      timestamp: new Date().toISOString(),
    });
    expect(parsed.status).toBe("ok");
  });
});
