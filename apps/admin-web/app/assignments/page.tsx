import { OperationalPage } from "../../components/shared/operational-page";
import { WORK_ROWS } from "../../lib/admin-data";

export default function AssignmentsPage() {
  return (
    <OperationalPage
      description="Assign owners and reviewers, rebalance workloads and review recurring Work exceptions."
      metricColumnHeader="Progress"
      metrics={[
        {
          label: "Pending assignment",
          value: "5",
          detail: "New & recurring items",
          icon: "clock",
          tone: "amber",
        },
        {
          label: "Auto-assigned",
          value: "38",
          detail: "Matched previous owner",
          icon: "check",
          tone: "green",
        },
        {
          label: "Avg team load",
          value: "14.2",
          detail: "Work items per staff",
          icon: "users",
          tone: "blue",
        },
        {
          label: "Exceptions",
          value: "2",
          detail: "Owner inactive / leave",
          icon: "alert",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Allocate work"
      primaryColumnHeader="Work Item"
      recordKind="assignment"
      rows={WORK_ROWS}
      tableSubtitle="Select any queue item to inspect team capacity, assign owner/reviewer & resolve exceptions"
      tableTitle="Assignment queue"
      tabs={[
        { label: "All queue", value: "all" },
        {
          label: "Pending assignment",
          value: "pending",
          matchStatus: "Pending assignment",
        },
        { label: "Overdue", value: "overdue", matchStatus: "Overdue" },
        { label: "Under review", value: "review", matchStatus: "Under review" },
      ]}
      title="Assignment queue"
    />
  );
}
