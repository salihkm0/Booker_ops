import { OperationalPage } from "../../components/shared/operational-page";
import { AUDIT_LOG_ROWS } from "../../lib/admin-data";

export default function AuditLogPage() {
  return (
    <OperationalPage
      description="Immutable audit trail of record creations, status changes, assignments, 2FA logins and file downloads."
      metricColumnHeader="Scope"
      metrics={[
        {
          label: "Events (30d)",
          value: "1,284",
          detail: "All tenant records",
          icon: "shield",
          tone: "blue",
        },
        {
          label: "Auth & sessions",
          value: "412",
          detail: "Logins & 2FA checks",
          icon: "users",
          tone: "green",
        },
        {
          label: "Policy changes",
          value: "18",
          detail: "Roles & templates",
          icon: "settings",
          tone: "violet",
        },
        {
          label: "File downloads",
          value: "294",
          detail: "Vault & exports",
          icon: "download",
          tone: "amber",
        },
      ]}
      primaryActionLabel="Log compliance note"
      primaryColumnHeader="Audit Event"
      recordKind="audit"
      rows={AUDIT_LOG_ROWS}
      tableSubtitle="Permission-scoped operational audit history"
      tableTitle="Audit Log"
      tabs={[
        { label: "All events", value: "all" },
        { label: "Verified", value: "verified", matchStatus: "Verified" },
        { label: "Published", value: "published", matchStatus: "Published" },
        { label: "Escalated", value: "escalated", matchStatus: "Escalated" },
      ]}
      title="Audit Log"
    />
  );
}
