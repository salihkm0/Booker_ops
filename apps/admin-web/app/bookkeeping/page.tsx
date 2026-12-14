import { OperationalPage } from "../../components/shared/operational-page";
import { WORK_ROWS } from "../../lib/admin-data";

export default function BookkeepingPage() {
  return (
    <OperationalPage
      description="Track monthly bookkeeping cycles, bank statement cutoffs and trial balance sign-offs."
      metricColumnHeader="Progress"
      metrics={[
        {
          label: "Monthly clients",
          value: "68",
          detail: "Nov close cycle",
          icon: "building",
          tone: "blue",
        },
        {
          label: "Reconciled",
          value: "51",
          detail: "75% closed",
          icon: "check",
          tone: "green",
        },
        {
          label: "Pending statements",
          value: "11",
          detail: "Client reminders out",
          icon: "clock",
          tone: "amber",
        },
        {
          label: "Partner review",
          value: "6",
          detail: "Ready for sign-off",
          icon: "clipboard",
          tone: "violet",
        },
      ]}
      primaryActionLabel="Log period close"
      primaryColumnHeader="Client / Period"
      rows={WORK_ROWS}
      tableSubtitle="Monthly bookkeeping status by client and assigned preparer"
      tableTitle="Bookkeeping Tracker"
      title="Bookkeeping Tracker"
    />
  );
}
