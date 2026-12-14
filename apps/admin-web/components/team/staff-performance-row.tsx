import { Avatar, Badge, Progress } from "@booker-ops/ui";
import type { StaffPerformanceMetric } from "../../lib/team-data";

export function StaffPerformanceRow({
  staff,
  onSelect,
}: {
  staff: StaffPerformanceMetric;
  onSelect: (staff: StaffPerformanceMetric) => void;
}) {
  const { loggedHours, targetHours, billableHours } = staff;
  const targetPct = targetHours
    ? Math.min(100, Math.round((loggedHours / targetHours) * 100))
    : 0;
  const billPct = loggedHours > 0 ? Math.round((billableHours / loggedHours) * 100) : 0;

  return (
    <tr onClick={() => onSelect(staff)} style={{ cursor: "pointer" }}>
      <td>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar initials={staff.initials} size="sm" />
          <div>
            <strong>{staff.name}</strong>
            <div className="bo-muted" style={{ fontSize: 11 }}>
              {staff.department} · {staff.role}
            </div>
          </div>
        </div>
      </td>
      <td style={{ minWidth: 160 }}>
        <div style={{ display: "grid", gap: 4 }}>
          <span style={{ fontSize: 12 }}>
            <strong>{loggedHours.toFixed(1)}h</strong>{" "}
            <span className="bo-muted">/ {targetHours}h</span>
          </span>
          <Progress
            label={`${staff.name} logged hours against target`}
            tone={targetPct >= 90 ? "green" : "blue"}
            value={targetPct}
          />
        </div>
      </td>
      <td>
        <strong>{billPct}%</strong>{" "}
        <span className="bo-muted" style={{ fontSize: 11 }}>
          ({billableHours.toFixed(1)}h)
        </span>
      </td>
      <td>
        <strong>{staff.tasksCompleted}</strong> done ·{" "}
        <span className="bo-muted">{staff.tasksInReview} in review</span>
      </td>
      <td>
        <Badge tone={staff.slaOnTimePct >= 94 ? "green" : "amber"}>
          {staff.slaOnTimePct}% on-time
        </Badge>
      </td>
      <td style={{ textAlign: "right" }}>
        <strong>{staff.avgCycleDays.toFixed(1)}d</strong>
      </td>
    </tr>
  );
}
