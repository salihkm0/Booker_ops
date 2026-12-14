"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Drawer,
  EmptyState,
  Input,
  PageHeader,
} from "@booker-ops/ui";
import { useMemo, useState } from "react";
import { exportToCsv } from "../../lib/export-csv";
import {
  INDIA_PERFORMANCE_METRICS,
  UAE_PERFORMANCE_METRICS,
  type StaffPerformanceMetric,
} from "../../lib/team-data";
import { ProgressGroup } from "../shared/chart-reveal";
import { KpiRow } from "../shared/kpi-row";
import { useAdminWorkspace } from "../shell/admin-workspace-context";
import { StaffPerformanceRow } from "./staff-performance-row";

export function PerformanceWorkspace() {
  const { activeFirm, firmConfig, notify } = useAdminWorkspace();
  const [query, setQuery] = useState("");
  const [selectedStaff, setSelectedStaff] = useState<StaffPerformanceMetric | null>(null);

  const metrics =
    activeFirm === "india" ? INDIA_PERFORMANCE_METRICS : UAE_PERFORMANCE_METRICS;

  const summary = useMemo(() => {
    const totalLogged = metrics.reduce((s, m) => s + m.loggedHours, 0);
    const totalBillable = metrics.reduce((s, m) => s + m.billableHours, 0);
    const totalTasks = metrics.reduce((s, m) => s + m.tasksCompleted, 0);
    const totalReview = metrics.reduce((s, m) => s + m.tasksInReview, 0);
    const avgSla = metrics.length
      ? Math.round(metrics.reduce((s, m) => s + m.slaOnTimePct, 0) / metrics.length)
      : 0;
    const utilizationPct =
      totalLogged > 0 ? Math.round((totalBillable / totalLogged) * 100) : 0;

    return {
      totalLogged,
      totalBillable,
      totalTasks,
      totalReview,
      avgSla,
      utilizationPct,
    };
  }, [metrics]);

  const filteredMetrics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return metrics;
    return metrics.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q),
    );
  }, [metrics, query]);

  function handleExport() {
    exportToCsv(
      `${activeFirm}-staff-performance.csv`,
      [
        "Staff",
        "Department",
        "Role",
        "Logged Hours",
        "Billable Hours",
        "Tasks Done",
        "SLA On-Time %",
        "Avg Cycle (d)",
      ],
      metrics.map((m) => [
        m.name,
        m.department,
        m.role,
        String(m.loggedHours),
        String(m.billableHours),
        String(m.tasksCompleted),
        `${m.slaOnTimePct}%`,
        String(m.avgCycleDays),
      ]),
    );
    notify(`Exported staff performance metrics (${firmConfig.shortRegion})`);
  }

  return (
    <main className="bo-data-workspace">
      <PageHeader
        actions={
          <Button leadingIcon="download" onClick={handleExport}>
            Export
          </Button>
        }
        description="Track staff logged hours, billable utilization, completed deliverables and SLA on-time performance."
        title="Staff performance"
      />

      <KpiRow
        variant="progress"
        metrics={[
          {
            label: "Logged hours (week)",
            value: `${summary.totalLogged.toFixed(1)}h`,
            detail: `${summary.totalBillable.toFixed(1)}h client billable`,
            icon: "clock",
            tone: "blue",
          },
          {
            label: "Billable utilization",
            value: `${summary.utilizationPct}%`,
            detail: "Target >= 75%",
            icon: "chart",
            tone: "violet",
          },
          {
            label: "SLA on-time rate",
            value: `${summary.avgSla}%`,
            detail: `${firmConfig.shortRegion} team average`,
            icon: "check",
            tone: "green",
          },
          {
            label: "Tasks completed",
            value: String(summary.totalTasks),
            detail: `${summary.totalReview} currently in review`,
            icon: "briefcase",
            tone: "amber",
          },
        ]}
      />

      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">Staff performance</div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
              Click any team member row to view individual utilization and SLA summary
            </div>
          </div>
          <Input
            aria-label="Search staff performance"
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search staff, department or role..."
            style={{ width: 250, minHeight: 34 }}
            value={query}
          />
        </CardHeader>

        <div className="bo-table-wrap">
          <table className="bo-table">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Logged / Target</th>
                <th>Billable %</th>
                <th>Deliverables</th>
                <th>SLA On-Time</th>
                <th style={{ textAlign: "right" }}>Avg Cycle</th>
              </tr>
            </thead>
            <ProgressGroup
              as="tbody"
              chartId="staff-hours"
              ready={filteredMetrics.length > 0}
              viewKey={query}
            >
              {filteredMetrics.length > 0 ? (
                filteredMetrics.map((staff) => (
                  <StaffPerformanceRow
                    key={staff.memberId}
                    staff={staff}
                    onSelect={setSelectedStaff}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      description="No team members match your search query."
                      icon="search"
                      title="No matching staff"
                    />
                  </td>
                </tr>
              )}
            </ProgressGroup>
          </table>
        </div>
      </Card>

      <Drawer
        footer={
          selectedStaff ? (
            <Button onClick={() => setSelectedStaff(null)} variant="primary">
              Done
            </Button>
          ) : null
        }
        onClose={() => setSelectedStaff(null)}
        open={selectedStaff !== null}
        title={selectedStaff ? `${selectedStaff.name} · Performance` : ""}
      >
        {selectedStaff ? (
          <div style={{ display: "grid", gap: 14 }}>
            <Card>
              <CardBody style={{ display: "grid", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <strong>{selectedStaff.role}</strong>
                    <div className="bo-muted" style={{ fontSize: 11 }}>
                      {selectedStaff.department}
                    </div>
                  </div>
                  <Badge tone={selectedStaff.slaOnTimePct >= 94 ? "green" : "amber"}>
                    {selectedStaff.slaOnTimePct}% SLA on-time
                  </Badge>
                </div>
                <div
                  className="bo-grid bo-grid-2"
                  style={{
                    gap: 10,
                    paddingTop: 8,
                    borderTop: "1px solid var(--bo-border)",
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span className="bo-muted" style={{ fontSize: 11 }}>
                      Logged Hours
                    </span>
                    <div>
                      <strong>
                        {selectedStaff.loggedHours.toFixed(1)}h /{" "}
                        {selectedStaff.targetHours}h
                      </strong>
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted" style={{ fontSize: 11 }}>
                      Billable Hours
                    </span>
                    <div>
                      <strong>
                        {selectedStaff.billableHours.toFixed(1)}h (
                        {selectedStaff.loggedHours > 0
                          ? Math.round(
                              (selectedStaff.billableHours / selectedStaff.loggedHours) *
                                100,
                            )
                          : 0}
                        %)
                      </strong>
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted" style={{ fontSize: 11 }}>
                      Tasks Completed
                    </span>
                    <div>
                      <strong>
                        {selectedStaff.tasksCompleted} done ·{" "}
                        {selectedStaff.tasksInReview} in review
                      </strong>
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted" style={{ fontSize: 11 }}>
                      Average Cycle Time
                    </span>
                    <div>
                      <strong>{selectedStaff.avgCycleDays.toFixed(1)} days</strong>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        ) : null}
      </Drawer>
    </main>
  );
}
