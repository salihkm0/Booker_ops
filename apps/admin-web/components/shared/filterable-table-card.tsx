"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  CardHeader,
  Drawer,
  EmptyState,
  Field,
  Input,
  Progress,
  Select,
  Switch,
  Tabs,
} from "@booker-ops/ui";
import { AssignOwnerDialog, OwnerCellButton } from "./owner-picker";
import { StatusCell, StatusEditor, StatusLabel, WORK_STATES } from "./record-status";
import { useMemo, useState } from "react";
import { type OnboardingChecklistItem, type OperationalRow } from "../../lib/admin-data";
import { exportToCsv } from "../../lib/export-csv";
import {
  ALL_CLIENT_DETAILS,
  ALL_DOCUMENT_VERSIONS,
  ALL_ONBOARDING_CHECKLISTS,
  ALL_WORK_DETAILS,
} from "../../lib/firm-data";
import { useAdminWorkspace, useRouteSearchQuery } from "../shell/admin-workspace-context";

export type RecordKind =
  | "client"
  | "onboarding"
  | "document"
  | "work"
  | "assignment"
  | "request"
  | "audit"
  | "import"
  | "report";

const STATUS_OPTIONS: Partial<Record<RecordKind, readonly string[]>> = {
  work: WORK_STATES,
  assignment: WORK_STATES,
  client: ["Active", "Needs docs", "Onboarding renewal"],
  document: ["Valid", "Expiring soon", "Expired", "Renewed"],
  request: [
    "Open",
    "In progress",
    "Awaiting client",
    "Pending sign-off",
    "Acknowledged",
    "Completed",
  ],
};

const DEFAULT_STEP_LABELS = [
  "Gather & verify client source inputs",
  "Validate statutory & tax registration records",
  "Import ledger & bank statements",
  "Perform preparer reconciliations",
  "Document adjustments & supporting workpapers",
  "Resolve open client clarifications",
  "Complete manager quality review",
  "Obtain client sign-off",
  "Submit filing & archive receipt",
];

const WORK_FILTER_STOPWORDS = new Set([
  "work",
  "works",
  "task",
  "tasks",
  "job",
  "jobs",
  "ticket",
  "tickets",
]);

function rowMatchesQuery(
  row: OperationalRow,
  rawQuery: string,
  recordKind?: RecordKind,
): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;
  const rawTokens = trimmed.split(/\s+/).filter(Boolean);
  const filteredTokens =
    recordKind === "work" || recordKind === "assignment"
      ? rawTokens.filter((t) => !WORK_FILTER_STOPWORDS.has(t))
      : rawTokens;
  const effectiveTokens = filteredTokens.length > 0 ? filteredTokens : rawTokens;
  const haystack =
    `${row.id} ${row.title} ${row.subtitle} ${row.owner} ${row.category} ${row.status}`.toLowerCase();
  return effectiveTokens.every((tok) => haystack.includes(tok));
}

function buildFallbackChecklist(
  row: OperationalRow,
): Array<{ id: string; label: string; done: boolean }> {
  const match = row.amountOrMetric.match(/(\d+)\s*\/\s*(\d+)/);
  const doneCount = match ? Number(match[1]) : 1;
  const totalCount = match ? Math.max(Number(match[2]), 1) : 4;
  return Array.from({ length: totalCount }).map((_, idx) => ({
    id: `${row.id}-step-${idx + 1}`,
    label: DEFAULT_STEP_LABELS[idx] ?? `Workflow step ${idx + 1}`,
    done: idx < doneCount,
  }));
}

export function FilterableTableCard({
  title,
  subtitle,
  rows,
  onRowsChange,
  recordKind,
  searchPlaceholder = "Search records...",
  primaryColumnHeader = "Record",
  metricColumnHeader = "Summary",
  tabs,
  enableSelection = true,
}: {
  title: string;
  subtitle: string;
  rows: OperationalRow[];
  onRowsChange?: (rows: OperationalRow[]) => void;
  recordKind?: RecordKind;
  searchPlaceholder?: string;
  primaryColumnHeader?: string;
  metricColumnHeader?: string;
  tabs?: Array<{ label: string; value: string; matchStatus?: string }>;
  enableSelection?: boolean;
}) {
  const { firmConfig, notify } = useAdminWorkspace();
  const defaultTabValue = tabs?.[0]?.value ?? "all";
  const [activeTab, setActiveTab] = useState(defaultTabValue);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeRow, setActiveRow] = useState<OperationalRow | null>(null);
  const {
    query,
    setQuery: handleQueryChange,
    highlightedId: highlightedRowId,
  } = useRouteSearchQuery({
    onAppliedOrReset: () => {
      setActiveTab(defaultTabValue);
      setSelectedIds([]);
      setActiveRow(null);
    },
    onOpenId: (id) => {
      const matched = rows.find((r) => r.id === id);
      if (matched) setActiveRow(matched);
    },
  });
  const [bulkOwner, setBulkOwner] = useState(firmConfig.owners[0] ?? "A. Khan");
  const [sortKey, setSortKey] = useState<
    "title" | "category" | "owner" | "date" | "status" | "amountOrMetric" | null
  >(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [assigningRow, setAssigningRow] = useState<OperationalRow | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [checklistsState, setChecklistsState] = useState<
    Record<string, OnboardingChecklistItem[]>
  >(ALL_ONBOARDING_CHECKLISTS);
  const [workChecksState, setWorkChecksState] = useState<
    Record<string, Array<{ id: string; label: string; done: boolean }>>
  >(() =>
    Object.fromEntries(
      Object.entries(ALL_WORK_DETAILS).map(([k, v]) => [k, v.checklist]),
    ),
  );
  const [noExpiryTracking, setNoExpiryTracking] = useState<Record<string, boolean>>({});
  const [assignmentReviewer, setAssignmentReviewer] = useState(
    firmConfig.id === "india" ? "Priya Nair" : "Maya Okafor",
  );
  const [assignmentPriority, setAssignmentPriority] = useState<
    "Normal" | "High" | "Urgent"
  >("High");
  const [assignmentNote, setAssignmentNote] = useState("Matched previous period owner");

  const filtered = useMemo(() => {
    const selectedTab = tabs?.find((t) => t.value === activeTab);
    const matched = rows.filter((row) => {
      if (selectedTab?.matchStatus && row.status !== selectedTab.matchStatus) {
        return false;
      }
      return rowMatchesQuery(row, query, recordKind);
    });
    if (!sortKey) {
      if (!highlightedRowId) return matched;
      return [...matched].sort((a, b) => {
        if (a.id === highlightedRowId) return -1;
        if (b.id === highlightedRowId) return 1;
        return 0;
      });
    }
    return [...matched].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [activeTab, highlightedRowId, query, recordKind, rows, sortDir, sortKey, tabs]);

  const tabItems = tabs?.map((t) => ({
    label: t.label,
    value: t.value,
    count: t.matchStatus
      ? rows.filter((r) => r.status === t.matchStatus).length
      : rows.length,
  }));

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, pageSize, safePage],
  );

  const allVisibleSelected =
    pagedRows.length > 0 && pagedRows.every((row) => selectedIds.includes(row.id));

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedIds(pagedRows.map((r) => r.id));
    } else {
      setSelectedIds([]);
    }
  }

  function toggleRowSelection(id: string, checked: boolean) {
    setSelectedIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id),
    );
  }

  function applyBulkAssign() {
    if (selectedIds.length === 0) return;
    if (onRowsChange) {
      onRowsChange(
        rows.map((r) => (selectedIds.includes(r.id) ? { ...r, owner: bulkOwner } : r)),
      );
    }
    notify(`Assigned ${selectedIds.length} record(s) to ${bulkOwner}`);
    setSelectedIds([]);
  }

  function toggleSort(
    key: "title" | "category" | "owner" | "date" | "status" | "amountOrMetric",
  ) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
    }
  }

  const statusOptions =
    recordKind && onRowsChange ? STATUS_OPTIONS[recordKind] : undefined;

  const inlineOwnerEditable =
    Boolean(onRowsChange) &&
    recordKind !== "audit" &&
    recordKind !== "import" &&
    recordKind !== "report";

  function updateRow(id: string, patch: Partial<OperationalRow>) {
    if (onRowsChange) {
      onRowsChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    }
    setActiveRow((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
  }

  function setChecklistStatus(
    onboardingId: string,
    itemId: string,
    nextStatus: OnboardingChecklistItem["status"],
  ) {
    const currentList = checklistsState[onboardingId] ?? [];
    const updated = currentList.map((item) => {
      if (item.id !== itemId) return item;
      return { ...item, status: nextStatus };
    });
    const verifiedCount = updated.filter((c) => c.status === "Verified").length;
    const pct = updated.length ? Math.round((verifiedCount / updated.length) * 100) : 0;

    setChecklistsState((prev) => ({ ...prev, [onboardingId]: updated }));
    updateRow(onboardingId, {
      date: `${verifiedCount} / ${updated.length} verified`,
      amountOrMetric: `${pct}%`,
      status:
        pct === 100 ? "Ready for work" : verifiedCount > 0 ? "Almost ready" : "Blocked",
      tone: pct === 100 ? "blue" : verifiedCount > 0 ? "green" : "amber",
    });
  }

  function toggleWorkChecklist(row: OperationalRow, itemId: string) {
    const list = workChecksState[row.id] ?? buildFallbackChecklist(row);
    const next = list.map((item) =>
      item.id === itemId ? { ...item, done: !item.done } : item,
    );
    const doneCount = next.filter((c) => c.done).length;

    setWorkChecksState((prev) => ({ ...prev, [row.id]: next }));
    updateRow(row.id, { amountOrMetric: `${doneCount} / ${next.length} steps` });
  }

  const colCount = (enableSelection ? 1 : 0) + 6;

  return (
    <>
      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">{title}</div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
              {subtitle}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div className="bo-seg-tabs" role="group" aria-label="Table density">
              <button
                type="button"
                className={`bo-seg-tab${density === "comfortable" ? " is-active" : ""}`}
                onClick={() => setDensity("comfortable")}
              >
                Comfortable
              </button>
              <button
                type="button"
                className={`bo-seg-tab${density === "compact" ? " is-active" : ""}`}
                onClick={() => setDensity("compact")}
              >
                Compact
              </button>
            </div>
            <Input
              aria-label={searchPlaceholder}
              onChange={(e) => {
                setPage(1);
                handleQueryChange(e.target.value);
              }}
              placeholder={searchPlaceholder}
              style={{ width: 230, minHeight: 34 }}
              value={query}
            />
            {query.trim().length > 0 ? (
              <Button
                onClick={() => {
                  setPage(1);
                  handleQueryChange("");
                }}
                size="sm"
                variant="ghost"
              >
                Clear
              </Button>
            ) : null}
          </div>
        </CardHeader>

        {tabItems ? (
          <div style={{ padding: "0 16px" }}>
            <Tabs
              items={tabItems}
              onChange={(next) => {
                setPage(1);
                setActiveTab(next);
              }}
              value={activeTab}
            />
          </div>
        ) : null}

        {enableSelection && selectedIds.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "10px 16px",
              background: "var(--bo-blue-soft)",
              borderBottom: "1px solid var(--bo-border)",
              fontSize: 12,
            }}
          >
            <strong>{selectedIds.length} selected</strong>
            <div
              style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
            >
              <Select
                aria-label="Bulk assign owner"
                onChange={(e) => setBulkOwner(e.target.value)}
                style={{ width: 170, minHeight: 30 }}
                value={bulkOwner}
              >
                {firmConfig.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
              <Button onClick={applyBulkAssign} size="sm" variant="primary">
                Assign owner
              </Button>
              <Button
                leadingIcon="download"
                onClick={() => {
                  const chosen = rows.filter((r) => selectedIds.includes(r.id));
                  exportToCsv(
                    "booker-ops-selected.csv",
                    [
                      "ID",
                      primaryColumnHeader,
                      "Category",
                      "Owner",
                      "Schedule",
                      "Status",
                      metricColumnHeader,
                    ],
                    chosen.map((r) => [
                      r.id,
                      r.title,
                      r.category,
                      r.owner,
                      r.date,
                      r.status,
                      r.amountOrMetric,
                    ]),
                  );
                  notify(`Exported ${chosen.length} selected record(s)`);
                }}
                size="sm"
                variant="secondary"
              >
                Export CSV
              </Button>
              <Button onClick={() => setSelectedIds([])} size="sm" variant="ghost">
                Clear
              </Button>
            </div>
          </div>
        ) : null}

        <div className="bo-table-wrap">
          <table
            className={`bo-table${density === "compact" ? " bo-table--compact" : ""}`}
          >
            <thead>
              <tr>
                {enableSelection ? (
                  <th style={{ width: 38 }}>
                    <Checkbox
                      ariaLabel="Select all visible rows"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                ) : null}
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("title")}
                    type="button"
                  >
                    {primaryColumnHeader}
                    {sortKey === "title" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("category")}
                    type="button"
                  >
                    Category
                    {sortKey === "category" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("owner")}
                    type="button"
                  >
                    Owner
                    {sortKey === "owner" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("date")}
                    type="button"
                  >
                    Schedule / Expiry
                    {sortKey === "date" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("status")}
                    type="button"
                  >
                    Status
                    {sortKey === "status" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th style={{ textAlign: "right" }}>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("amountOrMetric")}
                    style={{ marginLeft: "auto" }}
                    type="button"
                  >
                    {metricColumnHeader}
                    {sortKey === "amountOrMetric"
                      ? sortDir === "asc"
                        ? " ↑"
                        : " ↓"
                      : ""}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.length > 0 ? (
                pagedRows.map((row) => {
                  const checked = selectedIds.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setActiveRow(row)}
                      style={{
                        cursor: "pointer",
                        ...(highlightedRowId === row.id
                          ? { background: "var(--bo-active)" }
                          : {}),
                      }}
                    >
                      {enableSelection ? (
                        <td onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            ariaLabel={`Select ${row.title}`}
                            checked={checked}
                            onChange={(next) => toggleRowSelection(row.id, next)}
                          />
                        </td>
                      ) : null}
                      <td>
                        <div style={{ maxWidth: 340 }}>
                          <button
                            className="bo-record-link"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setActiveRow(row);
                            }}
                          >
                            {row.title}
                          </button>
                          <div
                            className="bo-muted"
                            style={{ fontSize: 11, marginTop: 3 }}
                          >
                            {row.subtitle}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="bo-cat-pill">{row.category}</span>
                      </td>
                      <td
                        onClick={
                          inlineOwnerEditable ? (e) => e.stopPropagation() : undefined
                        }
                      >
                        <OwnerCellButton
                          editable={inlineOwnerEditable}
                          onClick={() => setAssigningRow(row)}
                          owner={row.owner}
                        />
                      </td>
                      <td>{row.date}</td>
                      <StatusCell value={row.status} />
                      <td style={{ textAlign: "right" }}>
                        <strong>{row.amountOrMetric}</strong>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={colCount}>
                    <EmptyState
                      description="Try clearing the search query or switching status tabs."
                      icon="search"
                      title="No matching records"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bo-table-footer">
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {filtered.length === 0
              ? "Showing 0 records"
              : `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length} records`}
          </span>
          {totalPages > 1 ? (
            <div className="bo-table-pager">
              <Button
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                size="sm"
                variant="secondary"
              >
                Previous
              </Button>
              <span style={{ padding: "0 6px", fontVariantNumeric: "tabular-nums" }}>
                Page {safePage} of {totalPages}
              </span>
              <Button
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                size="sm"
                variant="secondary"
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>
      </Card>

      <AssignOwnerDialog
        allowUnassigned={recordKind === "assignment"}
        currentOwner={assigningRow?.owner ?? firmConfig.owners[0] ?? "A. Khan"}
        key={assigningRow ? `assign-${assigningRow.id}` : "assign-closed"}
        onClose={() => setAssigningRow(null)}
        onConfirm={(nextOwner) => {
          if (!assigningRow) return;
          updateRow(assigningRow.id, { owner: nextOwner });
          notify(`Assigned ${assigningRow.id} to ${nextOwner}`);
        }}
        open={assigningRow !== null}
        owners={firmConfig.owners}
        recordLabel={assigningRow ? `${assigningRow.id} · ${assigningRow.title}` : ""}
      />

      <Drawer
        footer={
          activeRow ? (
            <>
              <Button
                leadingIcon="download"
                onClick={() => {
                  exportToCsv(
                    `${activeRow.id.toLowerCase()}.csv`,
                    [
                      "ID",
                      "Title",
                      "Subtitle",
                      "Category",
                      "Owner",
                      "Schedule",
                      "Status",
                      "Metric",
                    ],
                    [
                      [
                        activeRow.id,
                        activeRow.title,
                        activeRow.subtitle,
                        activeRow.category,
                        activeRow.owner,
                        activeRow.date,
                        activeRow.status,
                        activeRow.amountOrMetric,
                      ],
                    ],
                  );
                  notify(`Exported ${activeRow.id}`);
                }}
                variant="secondary"
              >
                Export CSV
              </Button>
              <Button onClick={() => setActiveRow(null)} variant="primary">
                Done
              </Button>
            </>
          ) : null
        }
        onClose={() => setActiveRow(null)}
        open={activeRow !== null}
        title={activeRow ? `${activeRow.id} · ${activeRow.title}` : ""}
      >
        {activeRow ? (
          <div style={{ display: "grid", gap: 14 }}>
            <Card>
              <CardBody style={{ display: "grid", gap: 8 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  {statusOptions ? (
                    <span className="bo-muted">{activeRow.id}</span>
                  ) : (
                    <StatusLabel value={activeRow.status} />
                  )}
                  <span className="bo-muted" style={{ fontSize: 11.5 }}>
                    {activeRow.date}
                  </span>
                </div>
                <div style={{ fontSize: 12.5 }}>{activeRow.subtitle}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    paddingTop: 8,
                    borderTop: "1px solid var(--bo-border)",
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span className="bo-muted">Category</span>
                    <div>
                      <strong>{activeRow.category}</strong>
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted">{metricColumnHeader}</span>
                    <div>
                      <strong>{activeRow.amountOrMetric}</strong>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody style={{ display: "grid", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <strong style={{ fontSize: 13 }}>SLA &amp; Activity Timeline</strong>
                  <Badge
                    tone={
                      activeRow.status === "Overdue" || activeRow.status === "Expired"
                        ? "danger"
                        : activeRow.status === "Waiting on client" ||
                            activeRow.status === "Expiring soon"
                          ? "amber"
                          : "green"
                    }
                  >
                    {activeRow.status === "Overdue" || activeRow.status === "Expired"
                      ? "SLA Breach"
                      : activeRow.status === "Waiting on client" ||
                          activeRow.status === "Expiring soon"
                        ? "Attention needed"
                        : "On track"}
                  </Badge>
                </div>
                <div className="bo-timeline">
                  <div className="bo-timeline-item">
                    <strong>Current status: {activeRow.status}</strong>
                    <span>Schedule / target: {activeRow.date}</span>
                  </div>
                  <div className="bo-timeline-item">
                    <strong>Assigned to {activeRow.owner}</strong>
                    <span>Category: {activeRow.category}</span>
                  </div>
                  <div className="bo-timeline-item">
                    <strong>Record queued ({activeRow.id})</strong>
                    <span>{activeRow.amountOrMetric}</span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {statusOptions && (
              <StatusEditor
                key={activeRow.id}
                value={activeRow.status}
                options={statusOptions}
                onApply={(status) => {
                  updateRow(activeRow.id, { status });
                  notify(activeRow.id + " · " + status);
                }}
              />
            )}
            {recordKind !== "work" && recordKind !== "assignment" ? (
              <Field label="Assigned Owner">
                <Select
                  onChange={(e) => {
                    updateRow(activeRow.id, { owner: e.target.value });
                    notify(`Reassigned ${activeRow.id} to ${e.target.value}`);
                  }}
                  value={activeRow.owner}
                >
                  {firmConfig.owners.map((owner) => (
                    <option key={owner} value={owner}>
                      {owner}
                    </option>
                  ))}
                  <option value="Unassigned">Unassigned</option>
                  <option value="Operations Admin">Operations Admin</option>
                  <option value="System Escalation">System Escalation</option>
                </Select>
              </Field>
            ) : null}

            {recordKind === "assignment" ? (
              <Card>
                <CardBody style={{ display: "grid", gap: 12 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>
                      Resource Allocation &amp; Rebalancing
                    </strong>
                    <Badge tone={activeRow.owner === "Unassigned" ? "amber" : "blue"}>
                      {activeRow.owner === "Unassigned" ? "Needs Owner" : "Allocated"}
                    </Badge>
                  </div>

                  <div className="bo-grid bo-grid-2">
                    <Field label="Assign Owner">
                      <Select
                        onChange={(e) =>
                          updateRow(activeRow.id, { owner: e.target.value })
                        }
                        value={activeRow.owner}
                      >
                        <option value="Unassigned">Unassigned</option>
                        {firmConfig.owners.map((owner) => (
                          <option key={owner} value={owner}>
                            {owner}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Assign Reviewer">
                      <Select
                        onChange={(e) => setAssignmentReviewer(e.target.value)}
                        value={assignmentReviewer}
                      >
                        {firmConfig.owners.map((owner) => (
                          <option key={owner} value={owner}>
                            {owner}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>

                  <div className="bo-grid bo-grid-2">
                    <Field label="SLA Priority">
                      <Select
                        onChange={(e) =>
                          setAssignmentPriority(
                            e.target.value as "Normal" | "High" | "Urgent",
                          )
                        }
                        value={assignmentPriority}
                      >
                        <option value="Normal">Normal</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </Select>
                    </Field>
                    <Field label="Target Due Date">
                      <Input
                        onChange={(e) =>
                          updateRow(activeRow.id, { date: e.target.value })
                        }
                        value={activeRow.date}
                      />
                    </Field>
                  </div>

                  <Field label="Allocation / Exception Note">
                    <Input
                      onChange={(e) => setAssignmentNote(e.target.value)}
                      value={assignmentNote}
                    />
                  </Field>

                  <div
                    style={{
                      display: "grid",
                      gap: 8,
                      paddingTop: 6,
                      borderTop: "1px solid var(--bo-border)",
                    }}
                  >
                    <span className="bo-muted" style={{ fontSize: 11.5 }}>
                      Team Capacity Snapshot ({firmConfig.shortRegion})
                    </span>
                    {[
                      { name: firmConfig.owners[0] ?? "A. Khan", count: 14, pct: 70 },
                      { name: firmConfig.owners[1] ?? "S. Joseph", count: 19, pct: 95 },
                      { name: firmConfig.owners[3] ?? "R. Mehta", count: 11, pct: 55 },
                    ].map((member) => (
                      <div key={member.name} style={{ display: "grid", gap: 3 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 11.5,
                          }}
                        >
                          <span>{member.name}</span>
                          <span className="bo-muted">
                            {member.count} items ({member.pct}%)
                          </span>
                        </div>
                        <Progress
                          tone={member.pct > 85 ? "amber" : "blue"}
                          value={member.pct}
                        />
                      </div>
                    ))}
                  </div>

                  <Button
                    disabled={activeRow.owner === "Unassigned"}
                    leadingIcon="check"
                    onClick={() => {
                      updateRow(activeRow.id, { status: "In progress", tone: "blue" });
                      notify(
                        `Dispatched ${activeRow.id} to ${activeRow.owner} (Reviewer: ${assignmentReviewer})`,
                      );
                    }}
                    variant="primary"
                  >
                    Confirm &amp; Dispatch Assignment
                  </Button>
                </CardBody>
              </Card>
            ) : null}

            {(recordKind === "client" || activeRow.id.startsWith("CUST-")) &&
            ALL_CLIENT_DETAILS[activeRow.id] ? (
              <Card>
                <CardBody style={{ display: "grid", gap: 10 }}>
                  <strong style={{ fontSize: 13 }}>Client Engagement Profile</strong>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <span className="bo-muted">Permanent Customer ID</span>
                      <div>
                        <strong>{ALL_CLIENT_DETAILS[activeRow.id]!.customerId}</strong>
                      </div>
                    </div>
                    <div>
                      <span className="bo-muted">
                        {firmConfig.id === "india" ? "GSTIN" : "TRN"}
                      </span>
                      <div>
                        <strong>{ALL_CLIENT_DETAILS[activeRow.id]!.trn}</strong>
                      </div>
                    </div>
                    <div>
                      <span className="bo-muted">Billing Frequency</span>
                      <div>
                        <strong>
                          {ALL_CLIENT_DETAILS[activeRow.id]!.billingFrequency}
                        </strong>
                      </div>
                    </div>
                    <div>
                      <span className="bo-muted">Start Date</span>
                      <div>
                        <strong>{ALL_CLIENT_DETAILS[activeRow.id]!.startDate}</strong>
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted" style={{ fontSize: 11.5 }}>
                      Subscribed Services
                    </span>
                    <div
                      style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 5 }}
                    >
                      {ALL_CLIENT_DETAILS[activeRow.id]!.subscribedServices.map((srv) => (
                        <Badge key={srv} tone="blue">
                          {srv}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted" style={{ fontSize: 11.5 }}>
                      Authorized Portal Users
                    </span>
                    <div style={{ display: "grid", gap: 4, marginTop: 4, fontSize: 12 }}>
                      {ALL_CLIENT_DETAILS[activeRow.id]!.portalUsers.map((u) => (
                        <span key={u}>• {u}</span>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            ) : null}

            {(recordKind === "onboarding" ||
              activeRow.id.startsWith("ONB-") ||
              activeRow.id.startsWith("IN-ONB-")) &&
            checklistsState[activeRow.id] ? (
              <Card>
                <CardBody style={{ display: "grid", gap: 8 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>
                      Document Verification Checklist
                    </strong>
                  </div>
                  {checklistsState[activeRow.id]!.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        borderRadius: "var(--bo-radius-md)",
                        border: "1px solid var(--bo-border)",
                        background: "var(--bo-canvas)",
                        fontSize: 12,
                      }}
                    >
                      <div>
                        <strong>{item.documentName}</strong>
                        <div className="bo-muted" style={{ fontSize: 10.5 }}>
                          {item.mandatory ? "Mandatory" : "Optional"}
                          {item.expiryDate ? ` · Exp: ${item.expiryDate}` : ""}
                        </div>
                      </div>
                      <StatusEditor
                        label="Verification"
                        value={item.status}
                        options={["Pending", "Received", "Verified", "Rejected"] as const}
                        onApply={(status) =>
                          setChecklistStatus(activeRow.id, item.id, status)
                        }
                      />
                    </div>
                  ))}
                  <Button
                    leadingIcon="check"
                    onClick={() => {
                      updateRow(activeRow.id, {
                        status: "Completed",
                        tone: "green",
                        amountOrMetric: "100%",
                      });
                      notify(
                        `Onboarding marked complete; Accounts Manager notified for ${activeRow.id}`,
                      );
                    }}
                    variant="primary"
                  >
                    Mark onboarding complete &amp; notify Accounts Manager
                  </Button>
                </CardBody>
              </Card>
            ) : null}

            {recordKind === "document" ||
            activeRow.id.startsWith("DOC-") ||
            activeRow.id.startsWith("IN-DOC-") ? (
              <Card>
                <CardBody style={{ display: "grid", gap: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>Expiry Tracking &amp; Status</strong>
                    <Switch
                      checked={Boolean(noExpiryTracking[activeRow.id])}
                      label="No expiry tracking"
                      onChange={(checked) => {
                        setNoExpiryTracking((prev) => ({
                          ...prev,
                          [activeRow.id]: checked,
                        }));
                        if (checked) {
                          updateRow(activeRow.id, {
                            date: "No expiry",
                            status: "Valid",
                            tone: "green",
                          });
                        }
                      }}
                    />
                  </div>
                  {ALL_DOCUMENT_VERSIONS[activeRow.id] ? (
                    <div style={{ display: "grid", gap: 6 }}>
                      <span className="bo-muted" style={{ fontSize: 11.5 }}>
                        Version History
                      </span>
                      {ALL_DOCUMENT_VERSIONS[activeRow.id]!.map((ver) => (
                        <div
                          key={ver.version}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "8px 10px",
                            borderRadius: "var(--bo-radius-md)",
                            border: "1px solid var(--bo-border)",
                            fontSize: 12,
                          }}
                        >
                          <div>
                            <strong>{ver.version}</strong> · {ver.size}
                            <div className="bo-muted" style={{ fontSize: 10.5 }}>
                              Uploaded {ver.uploadedAt} by {ver.uploadedBy}
                            </div>
                          </div>
                          <StatusLabel value={ver.status} />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </CardBody>
              </Card>
            ) : null}

            {recordKind !== "assignment" &&
            (recordKind === "work" ||
              activeRow.id.startsWith("WK-") ||
              activeRow.id.startsWith("WK-IN-")) ? (
              <Card>
                <CardBody style={{ display: "grid", gap: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>
                      Work Execution &amp; Deliverables
                    </strong>
                    <Badge
                      tone={
                        ALL_WORK_DETAILS[activeRow.id]?.priority === "Urgent"
                          ? "danger"
                          : "blue"
                      }
                    >
                      {ALL_WORK_DETAILS[activeRow.id]?.priority ?? "Normal"} priority
                    </Badge>
                  </div>
                  <div style={{ fontSize: 12 }} className="bo-muted">
                    Owner: <strong>{activeRow.owner}</strong> · Reviewer:{" "}
                    <strong>
                      {ALL_WORK_DETAILS[activeRow.id]?.reviewer ??
                        firmConfig.owners[2] ??
                        "Maya Okafor"}
                    </strong>{" "}
                    · SLA: {ALL_WORK_DETAILS[activeRow.id]?.slaDeadline ?? activeRow.date}
                  </div>
                  <div style={{ display: "grid", gap: 6 }}>
                    {(() => {
                      const items =
                        workChecksState[activeRow.id] ??
                        buildFallbackChecklist(activeRow);
                      const completed = items.filter((item) => item.done).length;
                      return (
                        <>
                          <span className="bo-muted" style={{ fontSize: 11.5 }}>
                            Workflow Checklist ({completed} / {items.length} steps)
                          </span>
                          {items.map((item) => (
                            <div
                              key={item.id}
                              style={{
                                padding: "7px 10px",
                                borderRadius: "var(--bo-radius-md)",
                                border: "1px solid var(--bo-border)",
                              }}
                            >
                              <Checkbox
                                checked={item.done}
                                label={item.label}
                                onChange={() => toggleWorkChecklist(activeRow, item.id)}
                              />
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                  {ALL_WORK_DETAILS[activeRow.id]?.attachments &&
                  ALL_WORK_DETAILS[activeRow.id]!.attachments.length > 0 ? (
                    <div style={{ display: "grid", gap: 4 }}>
                      <span className="bo-muted" style={{ fontSize: 11.5 }}>
                        Working Files
                      </span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {ALL_WORK_DETAILS[activeRow.id]!.attachments.map((file) => (
                          <Badge key={file} tone="blue">
                            {file}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div style={{ display: "grid", gap: 4 }}>
                    <span className="bo-muted" style={{ fontSize: 11.5 }}>
                      Contributors
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {(
                        ALL_WORK_DETAILS[activeRow.id]?.contributors ?? [
                          `${activeRow.owner} (Owner)`,
                        ]
                      ).map((c) => (
                        <Badge key={c} tone="neutral">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </>
  );
}
