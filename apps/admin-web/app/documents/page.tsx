import { OperationalPage } from "../../components/shared/operational-page";
import { DOCUMENT_ROWS } from "../../lib/admin-data";

export default function DocumentsPage() {
  return (
    <OperationalPage
      description="Browse client documents by service, track version history and monitor expiry reminders."
      metricColumnHeader="Expiry Window"
      metrics={[
        {
          label: "Valid documents",
          value: "1,412",
          detail: "Latest versions active",
          icon: "file",
          tone: "green",
        },
        {
          label: "Expiring in 30d",
          value: "9",
          detail: "Auto-reminders queued",
          icon: "clock",
          tone: "amber",
        },
        {
          label: "Already expired",
          value: "2",
          detail: "Action required",
          icon: "alert",
          tone: "amber",
        },
        {
          label: "Renewed this month",
          value: "24",
          detail: "Archived safely",
          icon: "check",
          tone: "blue",
        },
      ]}
      primaryActionLabel="Upload document"
      primaryColumnHeader="Document / Version"
      recordKind="document"
      rows={DOCUMENT_ROWS}
      tableSubtitle="Latest versions are distinguished from archived renewals"
      tableTitle="Document vault"
      tabs={[
        { label: "All documents", value: "all" },
        { label: "Valid", value: "valid", matchStatus: "Valid" },
        { label: "Expiring soon", value: "expiring", matchStatus: "Expiring soon" },
        { label: "Expired", value: "expired", matchStatus: "Expired" },
      ]}
      title="Documents"
    />
  );
}
