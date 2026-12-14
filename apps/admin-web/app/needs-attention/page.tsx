import { OperationalPage } from "../../components/shared/operational-page";
import { ATTENTION_ROWS } from "../../lib/admin-data";

export default function NeedsAttentionPage() {
  return (
    <OperationalPage
      description="Overdue work items, expiring client documents and client threads awaiting response."
      metricColumnHeader="SLA / Value"
      metrics={[
        {
          label: "Total open",
          value: "8",
          detail: "Needs action today",
          icon: "inbox",
          tone: "amber",
        },
        {
          label: "Overdue work",
          value: "2",
          detail: "Escalated to manager",
          icon: "alert",
          tone: "amber",
        },
        {
          label: "Expiring documents",
          value: "3",
          detail: "Within 30 days",
          icon: "file",
          tone: "blue",
        },
        {
          label: "Client replies",
          value: "3",
          detail: "> 24h wait time",
          icon: "message",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Acknowledge selected"
      primaryColumnHeader="Item"
      rows={ATTENTION_ROWS}
      tableSubtitle="Sorted by SLA urgency and escalation tier"
      tableTitle="Priority attention queue"
      tabs={[
        { label: "All", value: "all" },
        { label: "Overdue", value: "overdue", matchStatus: "Overdue" },
        { label: "Expiring soon", value: "expiring", matchStatus: "Expiring soon" },
        { label: "Under review", value: "review", matchStatus: "Under review" },
      ]}
      title="Needs attention"
    />
  );
}
