"use client";

import { useEffect, useState } from "react";

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const holdMs = prefersReduced ? 220 : 680;
    const fadeMs = prefersReduced ? 120 : 260;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, holdMs);

    const unmountTimer = window.setTimeout(() => {
      setVisible(false);
    }, holdMs + fadeMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading Booker OS workspace"
      className={`bo-splash${exiting ? " is-exiting" : ""}`}
      role="status"
    >
      <div className="bo-splash-card">
        <div className="bo-splash-mark" aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0d9488"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="7" height="9" x="3" y="3" rx="1.5" />
            <rect width="7" height="5" x="14" y="3" rx="1.5" />
            <rect width="7" height="9" x="14" y="12" rx="1.5" />
            <rect width="7" height="5" x="3" y="16" rx="1.5" />
          </svg>
        </div>
        <div className="bo-splash-brand">
          <span className="bo-brand-word">
            Booker<span className="bo-brand-accent" style={{ color: "#0d9488" }}>OS</span>
          </span>
          <p className="bo-splash-sub">Operations Control Workspace</p>
        </div>
        <div className="bo-splash-track" aria-hidden="true">
          <span className="bo-splash-bar" />
        </div>
      </div>
    </div>
  );
}
