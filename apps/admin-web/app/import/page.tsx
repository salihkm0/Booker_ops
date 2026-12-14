import { OperationalPage } from "../../components/shared/operational-page";
import { IMPORT_BATCH_ROWS } from "../../lib/admin-data";

export default function ImportPage() {
  return (
    <OperationalPage
      description="Bulk import clients, leads and historical Work items from Excel/CSV with dry-run duplicate & schema validation."
      metricColumnHeader="Rows"
      metrics={[
        {
          label: "Imports run",
          value: "14",
          detail: "Last 30 days",
          icon: "upload",
          tone: "blue",
        },
        {
          label: "Records synced",
          value: "1,240",
          detail: "Duplicate keys guarded",
          icon: "check",
          tone: "green",
        },
        {
          label: "Validation warnings",
          value: "6",
          detail: "Resolved before import",
          icon: "alert",
          tone: "amber",
        },
        {
          label: "Templates ready",
          value: "4",
          detail: "CSV / XLSX",
          icon: "file",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Upload CSV / Excel"
      primaryColumnHeader="Import Batch"
      recordKind="import"
      rows={IMPORT_BATCH_ROWS}
      tableSubtitle="Recent client, lead and engagement import runs"
      tableTitle="Import Data"
      tabs={[
        { label: "All batches", value: "all" },
        { label: "Completed", value: "completed", matchStatus: "Completed" },
        { label: "Warnings", value: "warnings", matchStatus: "Warnings" },
      ]}
      title="Import Data"
    />
  );
}
