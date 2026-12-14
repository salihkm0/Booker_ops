import { OperationalPage } from "../../components/shared/operational-page";
import { WORK_ROWS } from "../../lib/admin-data";

export default function DataEntryLogPage() {
  return (
    <OperationalPage
      description="Monitor daily voucher/invoice batch entries and maker-checker review status."
      metricColumnHeader="Steps"
      metrics={[
        {
          label: "Batches logged",
          value: "142",
          detail: "This week",
          icon: "file",
          tone: "blue",
        },
        {
          label: "Verified",
          value: "128",
          detail: "90% checked",
          icon: "check",
          tone: "green",
        },
        {
          label: "Pending check",
          value: "12",
          detail: "Reviewer queue",
          icon: "clock",
          tone: "amber",
        },
        {
          label: "Exceptions",
          value: "2",
          detail: "Missing TRN",
          icon: "alert",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Log batch"
      primaryColumnHeader="Batch / Client"
      rows={WORK_ROWS}
      tableSubtitle="Document batches entered into accounting ledgers"
      tableTitle="Data Entry Log"
      title="Data Entry Log"
    />
  );
}
