"use client";

import { useState } from "react";
import { fetchApiHealth } from "../lib/api";

export function ApiHealthStatus() {
  const [status, setStatus] = useState<string>("Not checked yet");
  const [checking, setChecking] = useState(false);

  async function check() {
    setChecking(true);
    try {
      const response = await fetchApiHealth();
      setStatus(`API reachable (${response.data.service}: ${response.data.status})`);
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
