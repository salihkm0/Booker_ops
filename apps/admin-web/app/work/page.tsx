import { OperationalPage } from "../../components/shared/operational-page";
import { WORK_ROWS } from "../../lib/admin-data";

export default function WorkPage() {
  return (
    <OperationalPage
      description="All active Work Numbers across accounting, VAT, Corporate Tax, payroll and audit."
      metricColumnHeader="Checklist"
      metrics={[
        {
          label: "Open work items",
          value: "186",
          detail: "24 due this week",
          icon: "briefcase",
          tone: "blue",
        },
        {
          label: "Completed",
          value: "153",
          detail: "82% completion",
          icon: "check",
          tone: "green",
        },
        {
          label: "Waiting on client",
          value: "19",
          detail: "6 need reminder",
          icon: "clock",
          tone: "amber",
        },
        {
          label: "Overdue",
          value: "7",
          detail: "2 escalated",
          icon: "alert",
          tone: "amber",
        },
      ]}
      primaryActionLabel="Create work"
      primaryColumnHeader="Work Item"
      recordKind="work"
      rows={WORK_ROWS}
      tableSubtitle="Click-free filtering by status and search by client, Work # or owner"
      tableTitle="All work"
      tabs={[
        { label: "All work", value: "all" },
        { label: "In progress", value: "progress", matchStatus: "In progress" },
        { label: "Under review", value: "review", matchStatus: "Under review" },
        { label: "Overdue", value: "overdue", matchStatus: "Overdue" },
      ]}
      title="All work"
    />
  );
}
