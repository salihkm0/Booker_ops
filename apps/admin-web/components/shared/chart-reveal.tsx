"use client";

import { DonutChart as Ring, LineChart as Trend } from "@booker-ops/ui";
import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useChartPlayback, type ChartViewKey } from "./chart-reveal-provider";
import styles from "./chart-reveal.module.css";

type ChartProps = {
  /** Unique across pages. Never include the firm, page number or filters in this ID. */
  chartId: string;
};

type FilterableChartProps = ChartProps & {
  /** A filter value or memoized rows. Changing it finishes an in-flight animation. */
  viewKey?: ChartViewKey;
};

type ProgressGroupProps = FilterableChartProps & {
  as?: "div" | "tbody";
  ready?: boolean;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

// One group keeps all its bars in sync. Render a real tbody for table rows.
export function ProgressGroup({
  as: Container = "div",
  chartId,
  ready = true,
  viewKey = "",
  className = "",
  style,
  children,
}: ProgressGroupProps) {
  const playback = useChartPlayback({ chartId, ready, viewKey });
  return (
    <Container {...playback} className={`${styles.chart} ${className}`} style={style}>
      {children}
    </Container>
  );
}

export function DonutChart({
  chartId,
  ...props
}: ComponentProps<typeof Ring> & ChartProps) {
  const playback = useChartPlayback({
    chartId,
    ready: props.segments.some(({ value }) => value > 0),
    viewKey: props.selectedSegment ?? "",
  });
  return (
    <div {...playback} className={styles.chart} data-chart="donut">
      <Ring {...props} />
    </div>
  );
}

export function LineChart({
  chartId,
  viewKey = "",
  ...props
}: ComponentProps<typeof Trend> & FilterableChartProps) {
  const plot = useRef<HTMLDivElement>(null);
  const playback = useChartPlayback({
    chartId,
    ready: props.series.some(({ values }) => values.length > 0),
    viewKey,
  });
  const phase = playback["data-reveal"];

  useLayoutEffect(() => {
    if (phase !== "playing") return;
    // The UI library draws markers outside the SVG. Convert their percentage
    // offsets to plot widths so markers and paths share the same moving edge.
    plot.current?.querySelectorAll<HTMLElement>("svg ~ span").forEach((point) => {
      point.style.setProperty("--point-x", point.style.left.replace("%", "cqw"));
    });
  }, [phase]);

  return (
    <div {...playback} ref={plot} className={styles.chart} data-chart="line">
      <Trend {...props} />
    </div>
  );
}
