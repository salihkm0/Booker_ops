"use client";

import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Dialog,
  Drawer,
  Field,
  Input,
  PageHeader,
  Select,
} from "@booker-ops/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OperationalRow } from "../../lib/admin-data";
import { exportToCsv } from "../../lib/export-csv";
import { ALL_WORK_DETAILS } from "../../lib/firm-data";
import { INDIA_WORK_ROWS } from "../../lib/india-data";
import { AssignOwnerDialog, OwnerCellButton } from "../shared/owner-picker";
import { StatusCell, StatusEditor, WORK_STATES } from "../shared/record-status";
import { useAdminWorkspace } from "../shell/admin-workspace-context";
import { DashboardAnalytics } from "./dashboard-analytics";
import { KpiDetailCard } from "./kpi-detail-card";
import { TodaySummaryCards } from "./today-summary-cards";

type WorkItem = {
  id: string;
  client: string;
  service: string;
  owner: string;
  due: string;
  status: string;
};

const INITIAL_WORK: WorkItem[] = [
  {
    id: "WK-2026-01842",
    client: "Northwind Trading LLC",
    service: "VAT return · Q4 2026",
    owner: "A. Khan",
    due: "Today, 4:00 PM",
    status: "In progress",
  },
  {
    id: "WK-2026-01839",
    client: "Brightline Studio FZ-LLC",
    service: "Monthly bookkeeping · Nov",
    owner: "S. Joseph",
    due: "Today, 5:30 PM",
    status: "Waiting on client",
  },
  {
    id: "WK-2026-01831",
    client: "Meridian Foods LLC",
    service: "Corporate tax registration",
    owner: "R. Mehta",
    due: "Tomorrow",
    status: "Under review",
  },
  {
    id: "WK-2026-01827",
    client: "Cedar & Co. Consultants",
    service: "Management accounts · Nov",
    owner: "M. Ali",
    due: "Dec 09",
    status: "Overdue",
  },
];

function toWorkItems(rows: OperationalRow[]): WorkItem[] {
  return rows.slice(0, 4).map((r) => ({
    id: r.id,
    client: r.subtitle.split(" · ")[0] ?? r.subtitle,
    service: r.title,
    owner: r.owner,
    due: r.date,
    status: r.status,
  }));
}

export function OverviewWorkspace() {
  const router = useRouter();
  const { activeFirm, firmConfig, activeRole, userProfile, notify } = useAdminWorkspace();

  const [workItems, setWorkItems] = useState<WorkItem[]>(() =>
    activeFirm === "india" ? toWorkItems(INDIA_WORK_ROWS) : INITIAL_WORK,
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [assigningWork, setAssigningWork] = useState<WorkItem | null>(null);
  const [checklistState, setChecklistState] = useState<
    Record<string, Array<{ id: string; label: string; done: boolean }>>
  >(() =>
    Object.fromEntries(
      Object.entries(ALL_WORK_DETAILS).map(([k, v]) => [k, v.checklist]),
    ),
  );

  const [newClient, setNewClient] = useState(
    activeFirm === "india" ? "Mehta Pharma Exports Pvt Ltd" : "Northwind Trading LLC",
  );
  const [newService, setNewService] = useState("");
  const [newOwner, setNewOwner] = useState(firmConfig.owners[0] ?? "A. Khan");
  const [newDue, setNewDue] = useState("Tomorrow, 2:00 PM");

  const filteredWork =
    statusFilter === "All"
      ? workItems
      : workItems.filter((item) => item.status === statusFilter);

  const completedDelta = workItems.filter((w) => w.status === "Completed").length;
  const completedCount = 153 + completedDelta;
  const remainingCount = Math.max(0, 33 + (workItems.length - 4) - completedDelta);

  function handleExport() {
    exportToCsv(
      "booker-ops-today-work.csv",
      ["Work Number", "Service", "Client", "Owner", "Due", "Status"],
      filteredWork.map((w) => [w.id, w.service, w.client, w.owner, w.due, w.status]),
    );
    notify(`Exported ${filteredWork.length} work items`);
  }

  function handleCreateWork() {
    if (!newService.trim()) return;
    const prefix = activeFirm === "india" ? "WK-IN-2026-0" : "WK-2026-0";
    const id = `${prefix}${Math.floor(2850 + Math.random() * 140)}`;
    const created: WorkItem = {
      id,
      client: newClient,
      service: newService.trim(),
      owner: newOwner,
      due: newDue.trim() || "Dec 12",
      status: "In progress",
    };
    setWorkItems((prev) => [created, ...prev]);
    setNewService("");
    setCreateOpen(false);
    notify(`Created ${id} for ${created.client}`);
  }

  return (
    <main className="bo-data-workspace">
      <PageHeader
        actions={
          <>
            <Button leadingIcon="download" onClick={handleExport}>
              Export
            </Button>
            <Button
              leadingIcon="plus"
              onClick={() => setCreateOpen(true)}
              variant="primary"
            >
              Create work
            </Button>
          </>
        }
        description={`${firmConfig.name} · ${firmConfig.shortRegion} (${firmConfig.currency}) · ${activeRole} view · ${userProfile.scopeSummary}`}
        title={`Good morning, ${userProfile.user.split(" ")[0]}`}
      />

      <div className="bo-grid bo-grid-4" style={{ marginBottom: 20 }}>
        <KpiDetailCard
          details={[
            {
              label: "New this month",
              value: activeFirm === "india" ? "+16" : "+12",
            },
            {
              label: "Active retainers",
              value: activeFirm === "india" ? "276" : "214",
            },
          ]}
          icon="building"
          label="Active clients"
          onClick={() => router.push("/clients", { scroll: true })}
          sparkline={[218, 224, 229, 235, 241, 248]}
          tone="teal"
          trend="+5.1% vs last mo"
          value={activeFirm === "india" ? "312" : "248"}
        />
        <KpiDetailCard
          details={[
            {
              label: "Due today",
              value: activeFirm === "india" ? "14" : "11",
            },
            {
              label: "Under review",
              value: activeFirm === "india" ? "22" : "18",
            },
          ]}
          icon="briefcase"
          label="Open work items"
          onClick={() => router.push("/work", { scroll: true })}
          sparkline={[172, 180, 176, 189, 184, 186]}
          tone="sky"
          trend={activeFirm === "india" ? "29 due this week" : "24 due this week"}
          value={String(
            (activeFirm === "india" ? 210 : 182) + workItems.length - completedDelta,
          )}
        />
        <KpiDetailCard
          active={statusFilter === "Waiting on client"}
          details={[
            { label: "Avg wait time", value: "2.4 days" },
            { label: "Filter", value: "Click to toggle" },
          ]}
          icon="clock"
          label="Waiting on client"
          onClick={() => {
            setFilterOpen(true);
            setStatusFilter((prev) =>
              prev === "Waiting on client" ? "All" : "Waiting on client",
            );
          }}
          sparkline={[24, 21, 23, 20, 18, 19]}
          tone="amber"
          trend="6 need reminder"
          value={activeFirm === "india" ? "18" : "19"}
        />
        <KpiDetailCard
          active={statusFilter === "Overdue"}
          details={[
            { label: "Past SLA", value: activeFirm === "india" ? "4" : "5" },
            { label: "Filter", value: "Click to toggle" },
          ]}
          icon="alert"
          label="Overdue work"
          onClick={() => {
            setFilterOpen(true);
            setStatusFilter((prev) => (prev === "Overdue" ? "All" : "Overdue"));
          }}
          sparkline={[11, 9, 10, 8, 8, 7]}
          tone="rose"
          trend={activeFirm === "india" ? "1 escalated" : "2 escalated"}
          value={activeFirm === "india" ? "5" : "7"}
        />
      </div>

      <DashboardAnalytics
        activeStatus={statusFilter}
        completedCount={completedCount}
        onSelectStatus={(status) => {
          setFilterOpen(true);
          setStatusFilter((prev) => (prev === status ? "All" : status));
        }}
        remainingCount={remainingCount}
      />

      <TodaySummaryCards
        completedCount={completedCount}
        remainingCount={remainingCount}
      />

      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">Work requiring attention</div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
              Priority work across your assigned teams · Click any row to inspect
              checklist
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button
              leadingIcon="filter"
              onClick={() => setFilterOpen((v) => !v)}
              size="sm"
              variant={filterOpen ? "primary" : "secondary"}
            >
              Filter
            </Button>
            <Button
              onClick={() => router.push("/work", { scroll: true })}
              size="sm"
              variant="ghost"
            >
              View all work
            </Button>
          </div>
        </CardHeader>

        {filterOpen ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              padding: "10px 16px",
              borderBottom: "1px solid var(--bo-border)",
              background: "var(--bo-inner)",
            }}
          >
            {["All", "In progress", "Waiting on client", "Under review", "Overdue"].map(
              (status) => (
                <Button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  size="sm"
                  variant={statusFilter === status ? "primary" : "secondary"}
                >
                  {status}
                </Button>
              ),
            )}
          </div>
        ) : null}

        <div className="bo-table-wrap">
          <table className="bo-table">
            <thead>
              <tr>
                <th>Work item</th>
                <th>Owner</th>
                <th>Due</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredWork.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "28px 16px" }}>
                    <div className="bo-muted" style={{ fontSize: 13, marginBottom: 10 }}>
                      No work items match the “{statusFilter}” filter.
                    </div>
                    <Button
                      onClick={() => setStatusFilter("All")}
                      size="sm"
                      variant="secondary"
                    >
                      Show all work
                    </Button>
                  </td>
                </tr>
              ) : (
                filteredWork.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedWork(row)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <div>
                        <button
                          type="button"
                          className="bo-record-link"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedWork(row);
                          }}
                        >
                          {row.service}
                        </button>
                        <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                          {row.id} · {row.client}
                        </div>
                      </div>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <OwnerCellButton
                        editable
                        onClick={() => setAssigningWork(row)}
                        owner={row.owner}
                      />
                    </td>
                    <td>{row.due}</td>
                    <StatusCell value={row.status} />
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog
        description="Assign a new Work Number linked to a permanent Customer ID."
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button
              disabled={!newService.trim()}
              onClick={handleCreateWork}
              variant="primary"
            >
              Create Work Number
            </Button>
          </>
        }
        onClose={() => setCreateOpen(false)}
        open={createOpen}
        title="Create Work Item"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Client">
            <Select onChange={(e) => setNewClient(e.target.value)} value={newClient}>
              {activeFirm === "india" ? (
                <>
                  <option value="Mehta Pharma Exports Pvt Ltd">
                    Mehta Pharma Exports Pvt Ltd (CUST-2042)
                  </option>
                  <option value="Kaveri Agro Tech Pvt Ltd">
                    Kaveri Agro Tech Pvt Ltd (CUST-2089)
                  </option>
                  <option value="Deccan FinServe LLP">
                    Deccan FinServe LLP (CUST-2015)
                  </option>
                  <option value="Vanguard Bengaluru Tech Pvt Ltd">
                    Vanguard Bengaluru Tech Pvt Ltd (CUST-2071)
                  </option>
                </>
              ) : (
                <>
                  <option value="Northwind Trading LLC">
                    Northwind Trading LLC (CUST-1042)
                  </option>
                  <option value="Brightline Studio FZ-LLC">
                    Brightline Studio FZ-LLC (CUST-1089)
                  </option>
                  <option value="Meridian Foods LLC">
                    Meridian Foods LLC (CUST-1015)
                  </option>
                  <option value="Cedar & Co. Consultants">
                    Cedar &amp; Co. Consultants (CUST-1071)
                  </option>
                </>
              )}
            </Select>
          </Field>
          <Field label="Service / Deliverable">
            <Input
              onChange={(e) => setNewService(e.target.value)}
              placeholder={
                activeFirm === "india"
                  ? "e.g. GSTR-3B · Dec 2026"
                  : "e.g. VAT return · Q1 2027"
              }
              value={newService}
            />
          </Field>
          <div className="bo-grid bo-grid-2">
            <Field label="Owner">
              <Select onChange={(e) => setNewOwner(e.target.value)} value={newOwner}>
                {firmConfig.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Due date">
              <Input onChange={(e) => setNewDue(e.target.value)} value={newDue} />
            </Field>
          </div>
        </div>
      </Dialog>

      <AssignOwnerDialog
        currentOwner={assigningWork?.owner ?? firmConfig.owners[0] ?? "A. Khan"}
        key={assigningWork ? `assign-work-${assigningWork.id}` : "assign-work-closed"}
        onClose={() => setAssigningWork(null)}
        onConfirm={(nextOwner) => {
          if (!assigningWork) return;
          setWorkItems((prev) =>
            prev.map((item) =>
              item.id === assigningWork.id ? { ...item, owner: nextOwner } : item,
            ),
          );
          notify(`Reassigned ${assigningWork.id} to ${nextOwner}`);
        }}
        open={assigningWork !== null}
        owners={firmConfig.owners}
        recordLabel={
          assigningWork ? `${assigningWork.id} · ${assigningWork.service}` : ""
        }
      />

      <Drawer
        footer={
          selectedWork ? (
            <Button onClick={() => setSelectedWork(null)} variant="primary">
              Close
            </Button>
          ) : null
        }
        onClose={() => setSelectedWork(null)}
        open={selectedWork !== null}
        title={selectedWork ? `${selectedWork.id} · ${selectedWork.service}` : ""}
      >
        {selectedWork ? (
          <div style={{ display: "grid", gap: 12 }}>
            <Card>
              <CardBody style={{ display: "grid", gap: 8, fontSize: 12.5 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{selectedWork.client}</strong>
                </div>
                <span className="bo-muted">
                  Owner: {selectedWork.owner} · Due: {selectedWork.due}
                </span>
              </CardBody>
            </Card>
            <Card>
              <CardBody style={{ display: "grid", gap: 10 }}>
                <strong style={{ fontSize: 13 }}>SLA &amp; Activity Timeline</strong>
                <div className="bo-timeline">
                  <div className="bo-timeline-item">
                    <strong>Status: {selectedWork.status}</strong>
                    <span>Due: {selectedWork.due}</span>
                  </div>
                  <div className="bo-timeline-item">
                    <strong>Owner: {selectedWork.owner}</strong>
                    <span>{selectedWork.client}</span>
                  </div>
                  <div className="bo-timeline-item">
                    <strong>Work item created ({selectedWork.id})</strong>
                    <span>{selectedWork.service}</span>
                  </div>
                </div>
              </CardBody>
            </Card>
            <StatusEditor
              label="Work status"
              key={selectedWork.id}
              value={selectedWork.status}
              options={WORK_STATES}
              onApply={(status) => {
                setWorkItems((items) =>
                  items.map((item) =>
                    item.id === selectedWork.id ? { ...item, status } : item,
                  ),
                );
                setSelectedWork({ ...selectedWork, status });
                notify(selectedWork.id + " · " + status);
              }}
            />
            <Card>
              <CardBody style={{ display: "grid", gap: 8 }}>
                <strong style={{ fontSize: 13 }}>Workflow Checklist</strong>
                {(
                  checklistState[selectedWork.id] ?? [
                    { id: "def-1", label: "Confirm client inputs", done: true },
                    {
                      id: "def-2",
                      label: "Prepare workpapers & submit for review",
                      done: false,
                    },
                  ]
                ).map((step) => (
                  <div
                    key={step.id}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "var(--bo-radius-md)",
                      border: "1px solid var(--bo-border)",
                    }}
                  >
                    <Checkbox
                      checked={step.done}
                      label={step.label}
                      onChange={() => {
                        setChecklistState((prev) => ({
                          ...prev,
                          [selectedWork.id]: (prev[selectedWork.id] ?? []).map((item) =>
                            item.id === step.id ? { ...item, done: !item.done } : item,
                          ),
                        }));
                      }}
                    />
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        ) : null}
      </Drawer>
    </main>
  );
}
