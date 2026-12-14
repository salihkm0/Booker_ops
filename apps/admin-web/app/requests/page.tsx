import { OperationalPage } from "../../components/shared/operational-page";
import { REQUEST_ROWS } from "../../lib/admin-data";

export default function RequestsPage() {
  return (
    <OperationalPage
      description="Track document requests, financial report approvals and client portal inquiries."
      metricColumnHeader="Reference"
      metrics={[
        {
          label: "Open requests",
          value: "19",
          detail: "Awaiting client",
          icon: "inbox",
          tone: "amber",
        },
        {
          label: "Pending approvals",
          value: "6",
          detail: "VAT & tax sign-off",
          icon: "check",
          tone: "blue",
        },
        {
          label: "Resolved this week",
          value: "28",
          detail: "Avg 14h turn-around",
          icon: "clock",
          tone: "green",
        },
        {
          label: "Escalated > 48h",
          value: "2",
          detail: "Reminder dispatched",
          icon: "alert",
          tone: "violet",
        },
      ]}
      primaryActionLabel="New request"
      primaryColumnHeader="Request / Client"
      recordKind="request"
      rows={REQUEST_ROWS}
      tableSubtitle="All client portal requests stay linked to their Customer ID and Work Number"
      tableTitle="Client requests & approvals"
      title="Requests"
    />
  );
}
