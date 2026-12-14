"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  Dialog,
  Field,
  Input,
  PageHeader,
  Select,
} from "@booker-ops/ui";
import { useMemo, useState } from "react";
import { WORK_ROWS, type OperationalRow } from "../../lib/admin-data";
import { exportToCsv } from "../../lib/export-csv";
import { INDIA_WORK_ROWS } from "../../lib/india-data";
import { FilterableTableCard } from "../shared/filterable-table-card";
import { KpiRow } from "../shared/kpi-row";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

const TODAY_ISO = "2026-12-07";
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type DayCell = {
  iso: string;
  day: number;
  inMonth: boolean;
};

function toIsoDate(year: number, monthZeroIdx: number, day: number): string {
  const m = String(monthZeroIdx + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function buildMonthGrid(year: number, monthZeroIdx: number): DayCell[] {
  const firstDay = new Date(year, monthZeroIdx, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthZeroIdx + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthZeroIdx, 0).getDate();

  const cells: DayCell[] = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    const prevDate = new Date(year, monthZeroIdx - 1, prevMonthDays - i);
    cells.push({
      iso: toIsoDate(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()),
      day: prevDate.getDate(),
      inMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      iso: toIsoDate(year, monthZeroIdx, d),
      day: d,
      inMonth: true,
    });
  }

  let trailing = 1;
  while (cells.length % 7 !== 0) {
    const nextDate = new Date(year, monthZeroIdx + 1, trailing);
    cells.push({
      iso: toIsoDate(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()),
      day: nextDate.getDate(),
      inMonth: false,
    });
    trailing++;
  }

  return cells;
}

function formatReadableIso(iso: string): string {
  const [yStr, mStr, dStr] = iso.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const monthShort = (MONTH_NAMES[m - 1] ?? "").slice(0, 3);
  return `${monthShort} ${String(d).padStart(2, "0")}, ${y}`;
}

export function WorkCalendarWorkspace() {
  const { activeFirm, firmConfig, notify } = useAdminWorkspace();
  const [rows, setRows] = useState<OperationalRow[]>(() =>
    activeFirm === "india" ? INDIA_WORK_ROWS : WORK_ROWS,
  );

  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);

  const [rangeStart, setRangeStart] = useState<string | null>("2026-12-07");
  const [rangeEnd, setRangeEnd] = useState<string | null>("2026-12-14");
  const [pickingEnd, setPickingEnd] = useState(false);
  const [hoverIso, setHoverIso] = useState<string | null>(null);

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newClient, setNewClient] = useState(
    activeFirm === "india" ? "Mehta Pharma Exports Pvt Ltd" : "Northwind Trading LLC",
  );
  const [newOwner, setNewOwner] = useState(firmConfig.owners[0] ?? "A. Khan");
  const [newIsoDate, setNewIsoDate] = useState("2026-12-11");
  const [newCategory, setNewCategory] = useState(
    activeFirm === "india" ? "GST Filing" : "VAT Filing",
  );

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const effectiveRange = useMemo<[string, string] | null>(() => {
    if (!rangeStart) return null;
    if (pickingEnd && hoverIso) {
      return rangeStart <= hoverIso ? [rangeStart, hoverIso] : [hoverIso, rangeStart];
    }
    const end = rangeEnd ?? rangeStart;
    return rangeStart <= end ? [rangeStart, end] : [end, rangeStart];
  }, [hoverIso, pickingEnd, rangeEnd, rangeStart]);

  const rowsByDate = useMemo(() => {
    const map: Record<string, OperationalRow[]> = {};
    for (const row of rows) {
      const iso = row.isoDate ?? TODAY_ISO;
      if (!map[iso]) map[iso] = [];
      map[iso].push(row);
    }
    return map;
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (!rangeStart) return rows;
    const end = rangeEnd ?? rangeStart;
    const [minIso, maxIso] = rangeStart <= end ? [rangeStart, end] : [end, rangeStart];
    return rows.filter((row) => {
      const iso = row.isoDate ?? TODAY_ISO;
      return iso >= minIso && iso <= maxIso;
    });
  }, [rangeEnd, rangeStart, rows]);

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function handleDayClick(iso: string) {
    if (!rangeStart || !pickingEnd) {
      if (rangeStart === iso && rangeEnd === iso && !pickingEnd) {
        setRangeStart(null);
        setRangeEnd(null);
        setPickingEnd(false);
        return;
      }
      setRangeStart(iso);
      setRangeEnd(iso);
      setPickingEnd(true);
      return;
    }

    if (iso === rangeStart) {
      setRangeEnd(iso);
      setPickingEnd(false);
      return;
    }

    const [start, end] = rangeStart <= iso ? [rangeStart, iso] : [iso, rangeStart];
    setRangeStart(start);
    setRangeEnd(end);
    setPickingEnd(false);
  }

  function applyPreset(preset: "today" | "week" | "next14" | "month" | "all") {
    setPickingEnd(false);
    if (preset === "all") {
      setRangeStart(null);
      setRangeEnd(null);
      return;
    }
    if (preset === "today") {
      setViewYear(2026);
      setViewMonth(11);
      setRangeStart("2026-12-07");
      setRangeEnd("2026-12-07");
      return;
    }
    if (preset === "week") {
      setViewYear(2026);
      setViewMonth(11);
      setRangeStart("2026-12-07");
      setRangeEnd("2026-12-13");
      return;
    }
    if (preset === "next14") {
      setViewYear(2026);
      setViewMonth(11);
      setRangeStart("2026-12-07");
      setRangeEnd("2026-12-20");
      return;
    }
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    setRangeStart(toIsoDate(viewYear, viewMonth, 1));
    setRangeEnd(toIsoDate(viewYear, viewMonth, lastDay));
  }

  function handleScheduleWork() {
    if (!newTitle.trim() || !newIsoDate) return;
    const prefix = activeFirm === "india" ? "WK-IN-2026-" : "WK-2026-";
    const id = `${prefix}${Math.floor(2900 + Math.random() * 900)}`;
    const created: OperationalRow = {
      id,
      title: newTitle.trim(),
      subtitle: `${newClient} · Scheduled`,
      owner: newOwner,
      category: newCategory,
      date: formatReadableIso(newIsoDate).replace(", 2026", ""),
      isoDate: newIsoDate,
      status: "In progress",
      tone: "blue",
      amountOrMetric: "0 / 5 steps",
    };
    setRows((prev) => [created, ...prev]);
    setRangeStart(newIsoDate);
    setRangeEnd(newIsoDate);
    setPickingEnd(false);
    setNewTitle("");
    setScheduleOpen(false);
    notify(`Scheduled ${id} on ${formatReadableIso(newIsoDate)}`);
  }

  const selectionSummary = (() => {
    if (!rangeStart) return `Showing all ${rows.length} Work items`;
    const end = rangeEnd ?? rangeStart;
    const [minIso, maxIso] = rangeStart <= end ? [rangeStart, end] : [end, rangeStart];
    if (minIso === maxIso) {
      return `${formatReadableIso(minIso)} (${filteredRows.length} items)`;
    }
    return `${formatReadableIso(minIso)} – ${formatReadableIso(maxIso)} (${filteredRows.length} items)`;
  })();

  const overdueCount = filteredRows.filter((r) => r.status === "Overdue").length;
  const unassignedCount = filteredRows.filter((r) => r.owner === "Unassigned").length;

  return (
    <main style={{ display: "grid", gap: 18 }}>
      <PageHeader
        actions={
          <>
            <Button
              leadingIcon="download"
              onClick={() => {
                exportToCsv(
                  `${activeFirm}-calendar-work.csv`,
                  [
                    "Work Number",
                    "Deliverable",
                    "Client",
                    "Category",
                    "Owner",
                    "Due Date",
                    "Status",
                    "Progress",
                  ],
                  filteredRows.map((r) => [
                    r.id,
                    r.title,
                    r.subtitle,
                    r.category,
                    r.owner,
                    r.isoDate ?? r.date,
                    r.status,
                    r.amountOrMetric,
                  ]),
                );
                notify(`Exported ${filteredRows.length} calendar work items`);
              }}
            >
              Export range
            </Button>
            <Button
              leadingIcon="plus"
              onClick={() => {
                if (rangeStart) setNewIsoDate(rangeStart);
                setScheduleOpen(true);
              }}
              variant="primary"
            >
              Schedule work
            </Button>
          </>
        }
        description="Select a date or two-click time range on the calendar to view matching deliverables below."
        title="Work calendar"
      />

      <KpiRow
        variant="progress"
        metrics={[
          {
            label: "Total deliverables",
            value: String(rows.length),
            detail: `${firmConfig.shortRegion} schedule`,
            icon: "calendar",
            tone: "blue",
          },
          {
            label: "Selected range items",
            value: String(filteredRows.length),
            detail: rangeStart ? "Range active" : "All dates",
            icon: "briefcase",
            tone: "violet",
          },
          {
            label: "Pending assignment",
            value: String(unassignedCount),
            detail: "In current filter",
            icon: "clock",
            tone: "amber",
          },
          {
            label: "Overdue in range",
            value: String(overdueCount),
            detail: "SLA attention",
            icon: "alert",
            tone: "green",
          },
        ]}
      />

      <Card>
        <CardBody style={{ padding: 16 }}>
          <div className="bo-cal-split">
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Button
                    aria-label="Previous month"
                    iconOnly
                    leadingIcon="chevron-left"
                    onClick={() => shiftMonth(-1)}
                    size="sm"
                    variant="secondary"
                  />
                  <strong style={{ fontSize: 13.5, minWidth: 124, textAlign: "center" }}>
                    {MONTH_NAMES[viewMonth]} {viewYear}
                  </strong>
                  <Button
                    aria-label="Next month"
                    iconOnly
                    leadingIcon="chevron-right"
                    onClick={() => shiftMonth(1)}
                    size="sm"
                    variant="secondary"
                  />
                </div>
                <Button onClick={() => applyPreset("today")} size="sm" variant="ghost">
                  Today
                </Button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  gap: 4,
                  marginBottom: 4,
                }}
              >
                {WEEKDAYS.map((dayName) => (
                  <div
                    key={dayName}
                    className="bo-muted"
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      textAlign: "center",
                      padding: "2px 0",
                    }}
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              <div
                onMouseLeave={() => setHoverIso(null)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  gap: 4,
                }}
              >
                {cells.map((cell) => {
                  const dayItems = rowsByDate[cell.iso] ?? [];
                  const isToday = cell.iso === TODAY_ISO;
                  const isEndpoint =
                    effectiveRange !== null &&
                    (cell.iso === effectiveRange[0] || cell.iso === effectiveRange[1]);
                  const isInRange =
                    effectiveRange !== null &&
                    cell.iso >= effectiveRange[0] &&
                    cell.iso <= effectiveRange[1];
                  const hasOverdue = dayItems.some((d) => d.status === "Overdue");

                  return (
                    <button
                      key={cell.iso}
                      onClick={() => handleDayClick(cell.iso)}
                      onMouseEnter={() => {
                        if (pickingEnd) setHoverIso(cell.iso);
                      }}
                      style={{
                        height: 38,
                        padding: 0,
                        borderRadius: 8,
                        border: isEndpoint
                          ? "1.5px solid var(--bo-blue)"
                          : isInRange
                            ? "1px solid #bfdbfe"
                            : "1px solid transparent",
                        background: isEndpoint
                          ? "var(--bo-blue)"
                          : isInRange
                            ? "var(--bo-blue-soft)"
                            : cell.inMonth
                              ? "var(--bo-canvas)"
                              : "transparent",
                        color: isEndpoint
                          ? "#ffffff"
                          : isToday
                            ? "var(--bo-blue)"
                            : "var(--bo-ink)",
                        opacity: cell.inMonth ? 1 : 0.38,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 2,
                        position: "relative",
                      }}
                      title={
                        dayItems.length > 0
                          ? `${formatReadableIso(cell.iso)}: ${dayItems.length} deliverable(s)`
                          : formatReadableIso(cell.iso)
                      }
                      type="button"
                    >
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: isToday || isEndpoint ? 700 : 500,
                          lineHeight: 1,
                        }}
                      >
                        {cell.day}
                      </span>
                      {dayItems.length > 0 ? (
                        <span
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: "50%",
                            background: isEndpoint
                              ? "#ffffff"
                              : hasOverdue
                                ? "var(--bo-danger)"
                                : "var(--bo-blue)",
                          }}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bo-cal-aside">
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 6,
                  }}
                >
                  <strong style={{ fontSize: 13 }}>Selected Timerange</strong>
                  <Badge tone={rangeStart ? "blue" : "neutral"}>
                    {pickingEnd ? "Click end date" : rangeStart ? "Active" : "All dates"}
                  </Badge>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--bo-ink)" }}>
                  {selectionSummary}
                </div>
                <p className="bo-muted" style={{ margin: "4px 0 0", fontSize: 11.5 }}>
                  Click one date for a single day, or click a start date and end date to
                  filter a timerange.
                </p>
              </div>

              <div>
                <div
                  className="bo-muted"
                  style={{ fontSize: 11, fontWeight: 600, marginBottom: 8 }}
                >
                  QUICK PRESETS
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <Button
                    onClick={() => applyPreset("today")}
                    size="sm"
                    variant={
                      rangeStart === "2026-12-07" && rangeEnd === "2026-12-07"
                        ? "primary"
                        : "secondary"
                    }
                  >
                    Today (Dec 07)
                  </Button>
                  <Button
                    onClick={() => applyPreset("week")}
                    size="sm"
                    variant={
                      rangeStart === "2026-12-07" && rangeEnd === "2026-12-13"
                        ? "primary"
                        : "secondary"
                    }
                  >
                    Next 7 days
                  </Button>
                  <Button
                    onClick={() => applyPreset("next14")}
                    size="sm"
                    variant={
                      rangeStart === "2026-12-07" && rangeEnd === "2026-12-20"
                        ? "primary"
                        : "secondary"
                    }
                  >
                    Next 14 days
                  </Button>
                  <Button
                    onClick={() => applyPreset("month")}
                    size="sm"
                    variant="secondary"
                  >
                    Full month
                  </Button>
                  <Button
                    onClick={() => applyPreset("all")}
                    size="sm"
                    variant={rangeStart === null ? "primary" : "ghost"}
                  >
                    All dates
                  </Button>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  paddingTop: 8,
                  borderTop: "1px solid var(--bo-border)",
                  fontSize: 11.5,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "var(--bo-blue)",
                    }}
                  />
                  Scheduled work
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "var(--bo-danger)",
                    }}
                  />
                  Overdue item
                </span>
                {rangeStart ? (
                  <Button
                    onClick={() => applyPreset("all")}
                    size="sm"
                    style={{ marginLeft: "auto" }}
                    variant="ghost"
                  >
                    Clear selection
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <FilterableTableCard
        metricColumnHeader="Progress"
        onRowsChange={(nextFiltered) => {
          const updatedMap = new Map(nextFiltered.map((item) => [item.id, item]));
          setRows((prev) => prev.map((item) => updatedMap.get(item.id) ?? item));
        }}
        primaryColumnHeader="Scheduled Deliverable"
        recordKind="work"
        rows={filteredRows}
        searchPlaceholder="Filter selected calendar works..."
        subtitle={
          rangeStart
            ? `Showing Work deliverables within selected calendar timerange (${selectionSummary})`
            : "Showing all scheduled deliverables across the calendar — click any day or range above to filter"
        }
        tabs={[
          { label: "All in range", value: "all" },
          { label: "In progress", value: "progress", matchStatus: "In progress" },
          { label: "Under review", value: "review", matchStatus: "Under review" },
          { label: "Overdue", value: "overdue", matchStatus: "Overdue" },
          {
            label: "Pending assignment",
            value: "pending",
            matchStatus: "Pending assignment",
          },
        ]}
        title={
          rangeStart
            ? `Work in Selected Timerange · ${filteredRows.length}`
            : `All Scheduled Deliverables · ${filteredRows.length}`
        }
      />

      <Dialog
        description={`Schedule a new Work deliverable in ${firmConfig.shortRegion} on a specific due date.`}
        footer={
          <>
            <Button onClick={() => setScheduleOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button
              disabled={!newTitle.trim()}
              onClick={handleScheduleWork}
              variant="primary"
            >
              Add to calendar
            </Button>
          </>
        }
        onClose={() => setScheduleOpen(false)}
        open={scheduleOpen}
        title="Schedule Work Deliverable"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Deliverable title">
            <Input
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={
                activeFirm === "india"
                  ? "e.g. GSTR-3B Monthly Filing"
                  : "e.g. Q4 VAT Return Tie-Out"
              }
              value={newTitle}
            />
          </Field>
          <div className="bo-grid bo-grid-2">
            <Field label="Client">
              <Input onChange={(e) => setNewClient(e.target.value)} value={newClient} />
            </Field>
            <Field label="Due Date">
              <Input
                onChange={(e) => setNewIsoDate(e.target.value)}
                type="date"
                value={newIsoDate}
              />
            </Field>
          </div>
          <div className="bo-grid bo-grid-2">
            <Field label="Category">
              <Input
                onChange={(e) => setNewCategory(e.target.value)}
                value={newCategory}
              />
            </Field>
            <Field label="Owner">
              <Select onChange={(e) => setNewOwner(e.target.value)} value={newOwner}>
                {firmConfig.owners.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </Dialog>
    </main>
  );
}
