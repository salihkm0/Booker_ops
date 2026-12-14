"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnimationEvent,
  type ReactNode,
} from "react";
import type { FirmId } from "../../lib/firm-data";

const ChartHistory = createContext<Set<string> | null>(null);

// Keep this above WorkspaceShell. Its content is keyed by route and remounts
// during navigation. Only a firm change or browser reload starts a new set.
export function ChartRevealProvider({
  firm,
  children,
}: {
  firm: FirmId;
  children: ReactNode;
}) {
  const played = useMemo(() => new Set<string>(), [firm]);
  return <ChartHistory.Provider value={played}>{children}</ChartHistory.Provider>;
}

type Playback = "pending" | "playing" | "done";
export type ChartViewKey = string | number | readonly unknown[];

export function useChartPlayback({
  chartId,
  ready,
  viewKey = "",
}: {
  chartId: string;
  ready: boolean;
  viewKey?: ChartViewKey;
}) {
  const played = useContext(ChartHistory);
  if (!played) throw new Error("Charts must be inside ChartRevealProvider");

  const [phase, setPhase] = useState<Playback>("pending");
  const startedFor = useRef<ChartViewKey | null>(null);

  useLayoutEffect(() => {
    if (phase === "done") return;

    // A filter change during the sweep finishes it. The ref also keeps React
    // Strict Mode's repeated effect from treating this mount as a second visit.
    if (startedFor.current !== null) {
      if (!ready || startedFor.current !== viewKey) setPhase("done");
      return;
    }
    if (!ready) return;

    // Claim a reveal only when the chart has committed with visible data.
    startedFor.current = viewKey;
    const firstView = !played.has(chartId);
    played.add(chartId);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(firstView && !reducedMotion ? "playing" : "done");
  }, [chartId, phase, played, ready, viewKey]);

  function onAnimationEnd(event: AnimationEvent) {
    if (event.target === event.currentTarget) setPhase("done");
  }

  return { "data-reveal": phase, onAnimationEnd };
}
