"use client";

import { Icon } from "@booker-ops/ui";
import type { KpiMetric } from "../../lib/admin-data";
import { AnimatedNumber } from "./animated-number";

export type KpiCardVariant = "sparkline" | "progress" | "split";

export type InteractiveKpiMetric = KpiMetric & {
  onClick?: () => void;
  active?: boolean;
  trend?: string;
  details?: [
    { label: string; value: string },
    { label: string; value: string },
  ];
};

const TONE_MAP: Record<
  KpiMetric["tone"],
  { stroke: string; fill: string; iconBg: string; iconColor: string; trendColor: string }
> = {
  green: {
    stroke: "#0d9488",
    fill: "rgb(13 148 136 / 10%)",
    iconBg: "#f0fdfa",
    iconColor: "#0f766e",
    trendColor: "#0f766e",
  },
  blue: {
    stroke: "#0284c7",
    fill: "rgb(2 132 199 / 10%)",
    iconBg: "#f0f9ff",
    iconColor: "#0369a1",
    trendColor: "#0369a1",
  },
  amber: {
    stroke: "#d97706",
    fill: "rgb(217 119 6 / 10%)",
    iconBg: "#fffbeb",
    iconColor: "#b45309",
    trendColor: "#b45309",
  },
  violet: {
    stroke: "#6366f1",
    fill: "rgb(99 102 241 / 10%)",
    iconBg: "#eef2ff",
    iconColor: "#4338ca",
    trendColor: "#4338ca",
  },
};

const SPARKLINES: number[][] = [
  [18, 22, 20, 26, 29, 34],
  [28, 25, 31, 29, 33, 36],
  [24, 21, 23, 19, 20, 18],
  [14, 17, 15, 19, 18, 22],
];

const PROGRESS_PRESETS = [78, 64, 52, 86];

function deriveMeta(item: InteractiveKpiMetric): [
  { label: string; value: string },
  { label: string; value: string },
] {
  if (item.details) return item.details;

  const parts = item.detail.split("·").map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return [
      { label: "Summary", value: parts[0]! },
      {
        label: item.onClick ? "Action" : "Context",
        value: item.onClick ? "Click to filter" : parts[1]!,
      },
    ];
  }

  return [
    { label: "Status", value: item.detail },
    {
      label: item.onClick ? "Filter" : "Scope",
      value: item.onClick ? (item.active ? "Active" : "Click to filter") : "Live view",
    },
  ];
}

function renderSparklineCard(
  item: InteractiveKpiMetric,
  idx: number,
  palette: (typeof TONE_MAP)[KpiMetric["tone"]],
) {
  const sparkline = SPARKLINES[idx % SPARKLINES.length]!;
  const min = Math.min(...sparkline);
  const max = Math.max(...sparkline);
  const span = Math.max(1, max - min);
  const w = 180;
  const h = 24;

  const pts = sparkline.map((v, i) => ({
    x: (i / Math.max(1, sparkline.length - 1)) * w,
    y: h - 3 - ((v - min) / span) * (h - 6),
  }));

  const lineD = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaD = `${lineD} L ${w} ${h} L 0 ${h} Z`;
  const meta = deriveMeta(item);
  const trendText = item.trend ?? item.detail.split("·")[0]?.trim() ?? item.detail;

  return (
    <>
      <div>
        <div className="bo-kpi-top">
          <span className="bo-kpi-label">{item.label}</span>
          <span
            className="bo-kpi-icon-box"
            style={{ background: palette.iconBg, color: palette.iconColor }}
          >
            <Icon name={item.icon} size={17} />
          </span>
        </div>

        <div className="bo-kpi-main">
          <strong className="bo-kpi-value">
            <AnimatedNumber value={item.value} />
          </strong>
          <span className="bo-kpi-trend" style={{ color: palette.trendColor }}>
            {trendText}
          </span>
        </div>

        <div className="bo-kpi-spark">
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${w} ${h}`}
            preserveAspectRatio="none"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            <path className="bo-kpi-spark-area" d={areaD} fill={palette.fill} />
            <path
              className="bo-kpi-spark-line"
              d={lineD}
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="bo-kpi-meta">
        {meta.map((m) => (
          <div key={m.label} className="bo-kpi-meta-item">
            <span>{m.label}</span>
            <strong>{m.value}</strong>
          </div>
        ))}
      </div>
    </>
  );
}

function renderProgressCard(
  item: InteractiveKpiMetric,
  idx: number,
  palette: (typeof TONE_MAP)[KpiMetric["tone"]],
) {
  const pctMatch = item.value.match(/^(\d+(?:\.\d+)?)%$/);
  const pct = pctMatch
    ? Math.min(100, Math.max(8, Math.round(Number(pctMatch[1]))))
    : PROGRESS_PRESETS[idx % PROGRESS_PRESETS.length]!;

  return (
    <>
      <div className="bo-kpi-progress-head">
        <span className="bo-kpi-label">{item.label}</span>
        <span
          className="bo-kpi-pill"
          style={{ background: palette.iconBg, color: palette.iconColor }}
        >
          <Icon name={item.icon} size={13} />
          {pct}%
        </span>
      </div>

      <div className="bo-kpi-main" style={{ marginTop: 4 }}>
        <strong className="bo-kpi-value">
          <AnimatedNumber value={item.value} />
        </strong>
      </div>

      <div className="bo-kpi-bar-track" aria-hidden="true">
        <span
          className="bo-kpi-bar-fill"
          style={{ width: `${pct}%`, background: palette.stroke }}
        />
      </div>

      <div className="bo-kpi-progress-foot">
        <span>{item.detail}</span>
        {item.onClick ? (
          <strong style={{ color: palette.trendColor }}>
            {item.active ? "Filtered" : "Filter"}
          </strong>
        ) : null}
      </div>
    </>
  );
}

function renderSplitCard(
  item: InteractiveKpiMetric,
  palette: (typeof TONE_MAP)[KpiMetric["tone"]],
) {
  const meta = deriveMeta(item);

  return (
    <>
      <div>
        <div className="bo-kpi-top">
          <span className="bo-kpi-label">{item.label}</span>
          <span
            className="bo-kpi-pill"
            style={{ background: palette.iconBg, color: palette.iconColor }}
          >
            <Icon name={item.icon} size={13} />
          </span>
        </div>

        <div className="bo-kpi-split-body">
          <strong className="bo-kpi-value">
            <AnimatedNumber value={item.value} />
          </strong>
          <span className="bo-kpi-trend" style={{ color: palette.trendColor }}>
            {item.trend ?? "Live"}
          </span>
        </div>
      </div>

      <div className="bo-kpi-split-rows">
        {meta.map((m) => (
          <div key={m.label} className="bo-kpi-split-row">
            <span>{m.label}</span>
            <strong>{m.value}</strong>
          </div>
        ))}
      </div>
    </>
  );
}

export function KpiRow({
  metrics,
  variant = "sparkline",
}: {
  metrics: InteractiveKpiMetric[];
  variant?: KpiCardVariant;
}) {
  return (
    <div className="bo-grid bo-grid-4" style={{ marginBottom: 20 }}>
      {metrics.map((item, idx) => {
        const palette = TONE_MAP[item.tone];
        const variantClass =
          variant === "progress"
            ? " bo-kpi-card--progress"
            : variant === "split"
              ? " bo-kpi-card--split"
              : "";

        const content =
          variant === "progress"
            ? renderProgressCard(item, idx, palette)
            : variant === "split"
              ? renderSplitCard(item, palette)
              : renderSparklineCard(item, idx, palette);

        const splitStyle =
          variant === "split" && !item.active
            ? { borderLeftColor: palette.stroke }
            : undefined;

        if (item.onClick) {
          return (
            <button
              key={item.label}
              type="button"
              className={`bo-kpi-card${variantClass}${item.active ? " is-active" : ""}`}
              style={splitStyle}
              onClick={item.onClick}
              aria-pressed={item.active}
            >
              {content}
            </button>
          );
        }

        return (
          <div
            key={item.label}
            className={`bo-kpi-card is-static${variantClass}`}
            style={splitStyle}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
