"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Smoothly animates the leading numeric portion of a formatted metric string
 * (e.g. "248", "94.2%", "AED 1,756k", "14/14") while respecting reduced motion.
 */
export function AnimatedNumber({
  value,
  durationMs = 550,
}: {
  value: string;
  durationMs?: number;
}) {
  const [display, setDisplay] = useState(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const match = value.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const prefix = match[1] ?? "";
    const numStr = match[2]!;
    const suffix = match[3] ?? "";
    const hasComma = numStr.includes(",");
    const decimalPart = numStr.split(".")[1];
    const decimals = decimalPart ? decimalPart.length : 0;
    const target = Number(numStr.replace(/,/g, ""));

    if (!Number.isFinite(target) || target === 0) {
      setDisplay(value);
      return;
    }

    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;

      const formatted = current.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: hasComma,
      });

      setDisplay(`${prefix}${formatted}${suffix}`);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    }

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs]);

  return <>{display}</>;
}
