"use client";

import { AnimatedNumber } from "../shared/animated-number";

export type KpiTone = "teal" | "sky" | "amber" | "rose";

export type KpiDetailCardProps = {
  label: string;
  value: string;
  trend: string;
  icon: "building" | "briefcase" | "clock" | "alert";
  tone: KpiTone;
  sparkline: number[];
  details: [
    { label: string; value: string },
    { label: string; value: string },
  ];
  active?: boolean;
  onClick?: () => void;
};

const TONE_STYLES: Record<
  KpiTone,
  { stroke: string; fill: string; iconBg: string; iconColor: string; trendColor: string }
> = {
  teal: {
    stroke: "#0d9488",
    fill: "rgb(13 148 136 / 10%)",
    iconBg: "#f0fdfa",
    iconColor: "#0f766e",
    trendColor: "#0f766e",
  },
  sky: {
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
  rose: {
    stroke: "#dc2626",
    fill: "rgb(220 38 38 / 10%)",
    iconBg: "#fef2f2",
    iconColor: "#b91c1c",
    trendColor: "#b91c1c",
  },
};

function CardIcon({
  icon,
  color,
}: {
  icon: KpiDetailCardProps["icon"];
  color: string;
}) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (icon === "building") {
    return (
      <svg {...common}>
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
        <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
        <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
        <path d="M10 6h4M10 10h4M10 14h4M10 18h4" />
      </svg>
    );
  }

  if (icon === "briefcase") {
    return (
      <svg {...common}>
        <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  }

  if (icon === "clock") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function KpiDetailCard({
  label,
  value,
  trend,
  icon,
  tone,
  sparkline,
  details,
  active,
  onClick,
}: KpiDetailCardProps) {
  const palette = TONE_STYLES[tone];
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

  return (
    <button
      type="button"
      className={`bo-kpi-card${active ? " is-active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <div>
        <div className="bo-kpi-top">
          <span className="bo-kpi-label">{label}</span>
          <span
            className="bo-kpi-icon-box"
            style={{ background: palette.iconBg }}
          >
            <CardIcon color={palette.iconColor} icon={icon} />
          </span>
        </div>

        <div className="bo-kpi-main">
          <strong className="bo-kpi-value">
            <AnimatedNumber value={value} />
          </strong>
          <span className="bo-kpi-trend" style={{ color: palette.trendColor }}>
            {trend}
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
        {details.map((d) => (
          <div key={d.label} className="bo-kpi-meta-item">
            <span>{d.label}</span>
            <strong>{d.value}</strong>
          </div>
        ))}
      </div>
    </button>
  );
}
