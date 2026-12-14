"use client";

import { useState } from "react";
import {
  API_HEALTH_PATH,
  type ApiEnvelope,
  type HealthPayload,
} from "@booker-ops/contracts";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function ApiHealthStatus() {
  const [status, setStatus] = useState<string>("Not checked yet");
  const [checking, setChecking] = useState(false);

  async function check() {
    setChecking(true);
    try {
      const response = await fetch(`${apiUrl}${API_HEALTH_PATH}`, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`API returned HTTP ${response.status}`);
      }
      const payload = (await response.json()) as ApiEnvelope<HealthPayload>;
      setStatus(`API reachable (${payload.data.service}: ${payload.data.status})`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "API unreachable");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="status-row">
      <button
        className="button"
        disabled={checking}
        onClick={() => void check()}
        type="button"
      >
        {checking ? "Checking API..." : "Check API health"}
      </button>
      <span>{status}</span>
    </div>
  );
}
