"use client";

import { Button, Dialog, Field, Input, PageHeader, Select } from "@booker-ops/ui";
import { useState, type ReactNode } from "react";
import type { KpiMetric, OperationalRow } from "../../lib/admin-data";
import { exportToCsv } from "../../lib/export-csv";
import { getFirmOperationalRows } from "../../lib/firm-data";
import { useAdminWorkspace } from "../shell/admin-workspace-context";
import { FilterableTableCard, type RecordKind } from "./filterable-table-card";
import { KpiRow, type KpiCardVariant } from "./kpi-row";

export function OperationalPage({
  title,
  description,
  primaryActionLabel,
  secondaryActionLabel = "Export",
  metrics,
  tableTitle,
  tableSubtitle,
  rows: initialRows,
  tabs,
  primaryColumnHeader,
  metricColumnHeader,
  extraSection,
  recordKind,
}: {
  title: string;
  description: string;
  primaryActionLabel: string;
  secondaryActionLabel?: string;
  metrics: KpiMetric[];
  tableTitle: string;
  tableSubtitle: string;
  rows: OperationalRow[];
  tabs?: Array<{ label: string; value: string; matchStatus?: string }>;
  primaryColumnHeader?: string;
  metricColumnHeader?: string;
  extraSection?: ReactNode;
  recordKind?: RecordKind;
}) {
  const { activeFirm, firmConfig, notify, clients, setFirmClients } = useAdminWorkspace();
  const [localRows, setLocalRows] = useState<OperationalRow[]>(() =>
    getFirmOperationalRows(activeFirm, recordKind, initialRows),
  );
  const rows = recordKind === "client" ? clients : localRows;
  const setRows = recordKind === "client" ? setFirmClients : setLocalRows;
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newCategory, setNewCategory] = useState(rows[0]?.category ?? "General");
  const [newOwner, setNewOwner] = useState(firmConfig.owners[0] ?? "A. Khan");
  const [newDate, setNewDate] = useState("Dec 18, 2026");
  const [newMetric, setNewMetric] = useState("Pending");

  const localizedMetrics =
    activeFirm === "india"
      ? metrics.map((m) => ({
          ...m,
          value: m.value
            .replace(/AED\s*401k/g, "INR 86.4L")
            .replace(/AED\s*412k/g, "INR 48.4L")
            .replace(/AED\s*/g, "INR "),
        }))
      : metrics;

  function handleExport() {
    exportToCsv(
      `${activeFirm}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`,
      [
        "ID",
        primaryColumnHeader ?? "Record",
        "Details",
        "Category",
        "Owner",
        "Schedule / Expiry",
        "Status",
        metricColumnHeader ?? "Progress",
      ],
      rows.map((r) => [
        r.id,
        r.title,
        r.subtitle,
        r.category,
        r.owner,
        r.date,
        r.status,
        r.amountOrMetric,
      ]),
    );
    notify(`Exported ${rows.length} rows (${firmConfig.shortRegion})`);
  }

  function handleCreate() {
    if (!newTitle.trim()) return;
    const prefix =
      recordKind === "client"
        ? "CUST-"
        : recordKind === "document"
          ? activeFirm === "india"
            ? "IN-DOC-"
            : "DOC-"
          : recordKind === "onboarding"
            ? activeFirm === "india"
              ? "IN-ONB-"
              : "ONB-"
            : recordKind === "request"
              ? activeFirm === "india"
                ? "IN-REQ-"
                : "REQ-"
              : activeFirm === "india"
                ? "WK-IN-2026-"
                : "WK-2026-";
    const id = `${prefix}${Math.floor(2200 + Math.random() * 7000)}`;
    const created: OperationalRow = {
      id,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || `${id} · ${firmConfig.shortRegion} · ${title}`,
      owner: newOwner,
      category: newCategory.trim() || "Operations",
      date: newDate.trim() || "Today",
      status: "In progress",
      tone: "blue",
      amountOrMetric: newMetric.trim() || "Active",
    };
    setRows((prev) => [created, ...prev]);
    setNewTitle("");
    setNewSubtitle("");
    setCreateOpen(false);
    notify(`Created ${id}: ${created.title}`);
  }

  return (
    <main>
      <PageHeader
        actions={
          <>
            <Button leadingIcon="download" onClick={handleExport}>
              {secondaryActionLabel}
            </Button>
            <Button
              leadingIcon="plus"
              onClick={() => setCreateOpen(true)}
              variant="primary"
            >
              {primaryActionLabel}
            </Button>
          </>
        }
        description={description}
        title={title}
      />
      <KpiRow
        metrics={localizedMetrics}
        variant={
          (recordKind === "work" ||
          title.includes("Assignment") ||
          title.includes("Plan")
            ? "progress"
            : recordKind === "client" ||
                title.includes("VAT") ||
                title.includes("Bookkeeping")
              ? "sparkline"
              : "split") satisfies KpiCardVariant
        }
      />
      {extraSection ? <div style={{ marginBottom: 18 }}>{extraSection}</div> : null}
      <FilterableTableCard
        {...(metricColumnHeader ? { metricColumnHeader } : {})}
        onRowsChange={setRows}
        {...(primaryColumnHeader ? { primaryColumnHeader } : {})}
        {...(recordKind ? { recordKind } : {})}
        rows={rows}
        subtitle={tableSubtitle}
        {...(tabs ? { tabs } : {})}
        title={tableTitle}
      />

      <Dialog
        description={`Create a new ${firmConfig.shortRegion} record in ${title}.`}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button disabled={!newTitle.trim()} onClick={handleCreate} variant="primary">
              Save record
            </Button>
          </>
        }
        onClose={() => setCreateOpen(false)}
        open={createOpen}
        title={primaryActionLabel}
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label={primaryColumnHeader ?? "Title"}>
            <Input
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={`Enter ${title.toLowerCase()} name...`}
              value={newTitle}
            />
          </Field>
          <Field label="Client / Reference details">
            <Input
              onChange={(e) => setNewSubtitle(e.target.value)}
              placeholder={
                activeFirm === "india"
                  ? "e.g. Mehta Pharma Exports Pvt Ltd · CUST-2042"
                  : "e.g. Northwind Trading LLC · CUST-1042"
              }
              value={newSubtitle}
            />
          </Field>
          <div className="bo-grid bo-grid-2">
            <Field label="Category">
              <Input
                onChange={(e) => setNewCategory(e.target.value)}
                value={newCategory}
              />
            </Field>
            <Field label="Assigned Owner">
              <Select onChange={(e) => setNewOwner(e.target.value)} value={newOwner}>
                {firmConfig.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="bo-grid bo-grid-2">
            <Field label="Due / Expiry Date (DD/MM/YYYY)">
              <Input onChange={(e) => setNewDate(e.target.value)} value={newDate} />
            </Field>
            <Field
              label={
                metricColumnHeader
                  ? `${metricColumnHeader} (${firmConfig.currency})`
                  : `Progress (${firmConfig.currency})`
              }
            >
              <Input onChange={(e) => setNewMetric(e.target.value)} value={newMetric} />
            </Field>
          </div>
        </div>
      </Dialog>
    </main>
  );
}
