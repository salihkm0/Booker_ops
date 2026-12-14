import { OperationalPage } from "../../components/shared/operational-page";
import { WORK_ROWS } from "../../lib/admin-data";

export default function VatTrackerPage() {
  return (
    <OperationalPage
      description="UAE FTA VAT return cycles, TRN status, liability sign-offs and filing deadlines."
      metricColumnHeader="Progress"
      metrics={[
        {
          label: "Q4 VAT filings",
          value: "54",
          detail: "Due Jan 28",
          icon: "briefcase",
          tone: "blue",
        },
        {
          label: "Submitted",
          value: "21",
          detail: "FTA receipts archived",
          icon: "check",
          tone: "green",
        },
        {
          label: "Client approval",
          value: "14",
          detail: "Sign-off pending",
          icon: "clock",
          tone: "amber",
        },
        {
          label: "At risk",
          value: "3",
          detail: "Missing invoices",
          icon: "alert",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Prepare VAT return"
      primaryColumnHeader="VAT Return / Client"
      rows={WORK_ROWS}
      tableSubtitle="Statutory VAT tracking grouped by filing period"
      tableTitle="VAT Tracker"
      title="VAT Tracker"
    />
  );
}
