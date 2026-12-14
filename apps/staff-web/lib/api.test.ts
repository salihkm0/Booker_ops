import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest, fetchApiHealth } from "./api";

describe("apiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses structured API error messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: { message: "Workspace not found." } }),
      }),
    );

    await expect(apiRequest("/health")).rejects.toThrow("Workspace not found.");
  });

  it("requests the shared API health contract", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            data: { status: "ok", service: "api", timestamp: "2026-12-03T00:00:00.000Z" },
          }),
      }),
    );

    await expect(fetchApiHealth()).resolves.toMatchObject({
      data: { status: "ok", service: "api" },
    });
  });
});
