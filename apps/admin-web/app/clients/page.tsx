import { OperationalPage } from "../../components/shared/operational-page";
import { CLIENT_ROWS } from "../../lib/admin-data";

export default function ClientsPage() {
  return (
    <OperationalPage
      description="Client directory with permanent Customer IDs, subscribed services and assigned Accounts Managers."
      metricColumnHeader="Monthly Retainer"
      metrics={[
        {
          label: "Active clients",
          value: "248",
          detail: "+12 this month",
          icon: "building",
          tone: "green",
        },
        {
          label: "Contracted MRR",
          value: "AED 401k",
          detail: "Across 4 tax lines",
          icon: "wallet",
          tone: "blue",
        },
        {
          label: "Expiring KYC",
          value: "9",
          detail: "Next 30 days",
          icon: "file",
          tone: "amber",
        },
        {
          label: "Avg retention",
          value: "96.4%",
          detail: "Rolling 12 months",
          icon: "chart",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Add client"
      primaryColumnHeader="Client / Customer ID"
      recordKind="client"
      rows={CLIENT_ROWS}
      tableSubtitle="All client records are scoped by permanent Customer ID"
      tableTitle="Client portfolio"
      tabs={[
        { label: "All clients", value: "all" },
        { label: "Active", value: "active", matchStatus: "Active" },
        { label: "Needs docs", value: "docs", matchStatus: "Needs docs" },
      ]}
      title="Clients"
    />
  );
}
