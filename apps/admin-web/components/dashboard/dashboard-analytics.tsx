"use client";

import { Card, CardBody, CardHeader } from "@booker-ops/ui";
import { useState } from "react";
import { AnimatedNumber } from "../shared/animated-number";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

type PeriodKey = "Day" | "Week" | "Month";

type SeriesPoint = {
  label: string;
  completed: number;
  incoming: number;
};

const SERIES_BY_PERIOD: Record<PeriodKey, SeriesPoint[]> = {
  Day: [
    { label: "09:00", completed: 18, incoming: 12 },
    { label: "11:00", completed: 29, incoming: 21 },
    { label: "13:00", completed: 24, incoming: 18 },
    { label: "15:00", completed: 41, incoming: 28 },
    { label: "17:00", completed: 52, incoming: 34 },
    { label: "19:00", completed: 46, incoming: 26 },
  ],
  Week: [
    { label: "Mon", completed: 42, incoming: 36 },
    { label: "Tue", completed: 58, incoming: 44 },
    { label: "Wed", completed: 51, incoming: 48 },
    { label: "Thu", completed: 69, incoming: 52 },
    { label: "Fri", completed: 74, incoming: 45 },
    { label: "Sat", completed: 38, incoming: 22 },
  ],
  Month: [
    { label: "Jul", completed: 118, incoming: 96 },
    { label: "Aug", completed: 134, incoming: 112 },
    { label: "Sep", completed: 129, incoming: 108 },
    { label: "Oct", completed: 146, incoming: 118 },
    { label: "Nov", completed: 158, incoming: 124 },
    { label: "Dec", completed: 167, incoming: 131 },
  ],
};

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0]!.x} ${coords[0]!.y}`;

  let d = `M ${coords[0]!.x.toFixed(1)} ${coords[0]!.y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i]!;
    const p1 = coords[i + 1]!;
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function DashboardAnalytics({
  completedCount,
  remainingCount,
  activeStatus = "All",
  onSelectStatus,
}: {
  completedCount: number;
  remainingCount: number;
  activeStatus?: string;
  onSelectStatus?: (status: string) => void;
}) {
  const { activeFirm } = useAdminWorkspace();
  const [period, setPeriod] = useState<PeriodKey>("Week");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const points = SERIES_BY_PERIOD[period].map((p) =>
    activeFirm === "india"
      ? { ...p, completed: Math.round(p.completed * 1.12), incoming: Math.round(p.incoming * 1.1) }
      : p,
  );

  const width = 620;
  const height = 210;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 14;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(
    ...points.map((p) => Math.max(p.completed, p.incoming)),
    10,
  );
  const yCeiling = Math.ceil(maxVal / 20) * 20;

  const completedCoords = points.map((p, idx) => ({
    x: padLeft + (idx / Math.max(1, points.length - 1)) * plotW,
    y: padTop + plotH - (p.completed / yCeiling) * plotH,
  }));
  const incomingCoords = points.map((p, idx) => ({
    x: padLeft + (idx / Math.max(1, points.length - 1)) * plotW,
    y: padTop + plotH - (p.incoming / yCeiling) * plotH,
  }));

  const completedLine = buildSmoothPath(completedCoords);
  const incomingLine = buildSmoothPath(incomingCoords);
  const completedArea = `${completedLine} L ${completedCoords[completedCoords.length - 1]!.x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${completedCoords[0]!.x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const totalCompleted = points.reduce((acc, p) => acc + p.completed, 0);
  const totalIncoming = points.reduce((acc, p) => acc + p.incoming, 0);

  // Donut breakdown
  const waitingCount = activeFirm === "india" ? 18 : 19;
  const overdueCount = activeFirm === "india" ? 5 : 7;
  const inProgressCount = Math.max(1, remainingCount - waitingCount - overdueCount);
  const totalWork = completedCount + inProgressCount + waitingCount + overdueCount;

  const segments = [
    { label: "Completed", filterValue: "Completed", count: completedCount, color: "#16a34a" },
    { label: "In progress", filterValue: "In progress", count: inProgressCount, color: "#0d9488" },
    { label: "Waiting on client", filterValue: "Waiting on client", count: waitingCount, color: "#d97706" },
    { label: "Overdue", filterValue: "Overdue", count: overdueCount, color: "#dc2626" },
  ];

  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const hoveredCoord = hoveredIdx !== null ? completedCoords[hoveredIdx] : null;
  const tooltipLeftPct =
    hoveredCoord !== null && hoveredCoord !== undefined
      ? Math.min(84, Math.max(16, (hoveredCoord.x / width) * 100))
      : 50;

  return (
    <div className="bo-dash-analytics">
      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">Work &amp; delivery volume</div>
            <div className="bo-muted" style={{ fontSize: 12, marginTop: 2 }}>
              Completed deliverables vs incoming client requests
            </div>
          </div>
          <div className="bo-seg-tabs" role="tablist" aria-label="Chart timeframe">
            {(["Day", "Week", "Month"] as PeriodKey[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={period === key}
                className={`bo-seg-tab${period === key ? " is-active" : ""}`}
                onClick={() => setPeriod(key)}
              >
                {key}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardBody>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 28,
              marginBottom: 14,
            }}
          >
            <div>
              <div className="bo-muted" style={{ fontSize: 11.5 }}>
                Completed ({period})
              </div>
              <strong
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#0f766e",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {totalCompleted}
              </strong>
            </div>
            <div>
              <div className="bo-muted" style={{ fontSize: 11.5 }}>
                Incoming ({period})
              </div>
              <strong
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#0284c7",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {totalIncoming}
              </strong>
            </div>
            <div>
              <div className="bo-muted" style={{ fontSize: 11.5 }}>
                SLA Attainment
              </div>
              <strong
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#16a34a",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                94.2%
              </strong>
            </div>
          </div>

          <div className="bo-chart-wrap" onMouseLeave={() => setHoveredIdx(null)}>
            {hoveredPoint ? (
              <div
                className="bo-chart-tooltip"
                style={{ left: `${tooltipLeftPct}%` }}
              >
                <div className="bo-chart-tooltip-title">{hoveredPoint.label}</div>
                <div className="bo-chart-tooltip-row">
                  <span>Completed</span>
                  <strong style={{ color: "#0f766e" }}>{hoveredPoint.completed}</strong>
                </div>
                <div className="bo-chart-tooltip-row">
                  <span>Incoming</span>
                  <strong style={{ color: "#0284c7" }}>{hoveredPoint.incoming}</strong>
                </div>
              </div>
            ) : null}

            <svg
              aria-label="Work and delivery volume chart"
              role="img"
              viewBox={`0 0 ${width} ${height}`}
              style={{ width: "100%", height: "auto", display: "block" }}
            >
              <defs>
                <linearGradient id="boVolumeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d9488" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0d9488" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padTop + plotH * (1 - t);
                const val = Math.round(yCeiling * t);
                return (
                  <g key={t}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={t === 0 ? undefined : "3 3"}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fill="#64748b"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              <path className="bo-chart-area-fade" d={completedArea} fill="url(#boVolumeFill)" />
              <path
                className="bo-chart-line-draw"
                d={incomingLine}
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                className="bo-chart-line-draw"
                d={completedLine}
                fill="none"
                stroke="#0d9488"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {hoveredCoord ? (
                <line
                  x1={hoveredCoord.x}
                  y1={padTop}
                  x2={hoveredCoord.x}
                  y2={padTop + plotH}
                  stroke="#94a3b8"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              ) : null}

              {points.map((p, idx) => {
                const isHovered = hoveredIdx === idx;
                const sliceW = plotW / Math.max(1, points.length - 1);
                return (
                  <g key={p.label}>
                    <circle
                      cx={incomingCoords[idx]!.x}
                      cy={incomingCoords[idx]!.y}
                      r={isHovered ? 4 : 2.6}
                      fill="#ffffff"
                      stroke="#0ea5e9"
                      strokeWidth="2"
                    />
                    <circle
                      cx={completedCoords[idx]!.x}
                      cy={completedCoords[idx]!.y}
                      r={isHovered ? 4.8 : 3.2}
                      fill="#ffffff"
                      stroke="#0d9488"
                      strokeWidth="2.2"
                    />
                    <text
                      x={completedCoords[idx]!.x}
                      y={height - 6}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={isHovered ? "600" : "400"}
                      fill={isHovered ? "#0f172a" : "#64748b"}
                    >
                      {p.label}
                    </text>
                    <rect
                      x={completedCoords[idx]!.x - sliceW / 2}
                      y={padTop}
                      width={sliceW}
                      height={plotH + 20}
                      fill="transparent"
                      style={{ cursor: "crosshair" }}
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">Work status breakdown</div>
            <div className="bo-muted" style={{ fontSize: 12, marginTop: 2 }}>
              Current distribution across active deliverables
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="bo-donut-layout">
            <div className="bo-donut-wrap">
              <svg
                aria-label="Work status breakdown donut chart"
                role="img"
                viewBox="0 0 164 164"
                style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}
              >
                <circle
                  cx="82"
                  cy="82"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                />
                {segments.map((seg) => {
                  const pct = totalWork > 0 ? seg.count / totalWork : 0;
                  const dash = pct * circumference;
                  const dashOffset = -offsetAcc;
                  offsetAcc += dash;
                  return (
                    <circle
                      key={seg.label}
                      cx="82"
                      cy="82"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={`${dash} ${circumference}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
              </svg>
              <div className="bo-donut-center">
                <strong>
                  <AnimatedNumber value={String(totalWork)} />
                </strong>
                <span>Total items</span>
              </div>
            </div>

            <div className="bo-donut-legend">
              {segments.map((seg) => {
                const pct = totalWork > 0 ? Math.round((seg.count / totalWork) * 100) : 0;
                const isSelected = activeStatus === seg.filterValue;
                return (
                  <button
                    key={seg.label}
                    type="button"
                    className={`bo-donut-legend-btn${isSelected ? " is-active" : ""}`}
                    onClick={() => onSelectStatus?.(seg.filterValue)}
                    aria-pressed={isSelected}
                  >
                    <div className="bo-donut-legend-top">
                      <span className="bo-donut-legend-label">
                        <span
                          className="bo-donut-dot"
                          style={{ background: seg.color }}
                        />
                        {seg.label}
                      </span>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "var(--bo-ink)",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {seg.count}{" "}
                        <span className="bo-muted" style={{ fontWeight: 400 }}>
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="bo-donut-bar">
                      <span style={{ width: `${pct}%`, background: seg.color }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
