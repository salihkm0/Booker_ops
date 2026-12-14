import { OperationalPage } from "../../components/shared/operational-page";
import { WORK_ROWS } from "../../lib/admin-data";

export default function MyTasksPage() {
  return (
    <OperationalPage
      description="Tasks assigned to you with due dates, checklists and reviewer sign-offs."
      metricColumnHeader="Checklist"
      metrics={[
        {
          label: "Assigned to me",
          value: "8",
          detail: "2 due today",
          icon: "check",
          tone: "blue",
        },
        {
          label: "In progress",
          value: "5",
          detail: "Active steps",
          icon: "briefcase",
          tone: "green",
        },
        {
          label: "Awaiting review",
          value: "2",
          detail: "Partner queue",
          icon: "clock",
          tone: "violet",
        },
        {
          label: "Overdue",
          value: "1",
          detail: "Action today",
          icon: "alert",
          tone: "amber",
        },
      ]}
      primaryActionLabel="New task"
      primaryColumnHeader="Task / Work #"
      recordKind="work"
      rows={WORK_ROWS}
      tableSubtitle="Your personal active task queue across client engagements"
      tableTitle="My tasks"
      title="My Tasks"
    />
  );
}
