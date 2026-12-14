import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DataTable,
  PageHeader,
  StatCard,
  type TableColumn,
} from "@booker-ops/ui";

type Activity = { event: string; actor: string; time: string; state: string };
const activity: Activity[] = [
  {
    event: "Updated VAT return workflow",
    actor: "Maya Patel",
    time: "Today, 10:42 AM",
    state: "Published",
  },
  {
    event: "Invited new team member",
    actor: "Omar Hassan",
    time: "Today, 09:18 AM",
    state: "Completed",
  },
  {
    event: "Changed document expiry reminder",
    actor: "Maya Patel",
    time: "Yesterday, 04:26 PM",
    state: "Updated",
  },
];
const columns: TableColumn<Activity>[] = [
  { key: "event", header: "Activity", render: (row) => <strong>{row.event}</strong> },
  { key: "actor", header: "Performed by", render: (row) => row.actor },
  { key: "time", header: "Time", render: (row) => row.time },
  {
    key: "state",
    header: "Result",
    render: (row) => <Badge tone="green">{row.state}</Badge>,
  },
];

export default function StaffLandingPage() {
  return (
    <main>
      <PageHeader
        title="Administration"
        description="Manage the firm workspace, operating rules and access controls."
        actions={
          <Button variant="primary" leadingIcon="plus">
            Invite user
          </Button>
        }
      />
      <div className="bo-grid bo-grid-4" style={{ marginBottom: 18 }}>
        <StatCard
          label="Team members"
          value="32"
          icon="users"
          detail="3 pending invites"
          tone="blue"
        />
        <StatCard
          label="Active services"
          value="14"
          icon="briefcase"
          detail="Version controlled"
          tone="green"
        />
        <StatCard
          label="Workflow templates"
          value="26"
          icon="clipboard"
          detail="2 drafts"
          tone="violet"
        />
        <StatCard
          label="Audit events"
          value="1,284"
          icon="shield"
          detail="Last 30 days"
          tone="amber"
        />
      </div>
      <div className="bo-grid bo-grid-2">
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Workspace configuration</span>
          </CardHeader>
          <CardBody>
            <div style={{ display: "grid", gap: 14 }}>
              {[
                {
                  title: "Users & permissions",
                  desc: "Manage roles, teams and access to client records.",
                },
                {
                  title: "Services & workflows",
                  desc: "Configure service templates, checklists and due-date rules.",
                },
                {
                  title: "Document policies",
                  desc: "Set document categories, expiry rules and reminder schedules.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 13 }}>{item.title}</strong>
                    <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                      {item.desc}
                    </div>
                  </div>
                  <Button size="sm" trailingIcon="chevron-right">
                    Manage
                  </Button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Recent administrative activity</span>
            <Button size="sm" variant="ghost">
              Audit log
            </Button>
          </CardHeader>
          <DataTable
            columns={columns}
            rows={activity}
            rowKey={(row) => `${row.event}-${row.time}`}
          />
        </Card>
      </div>
    </main>
  );
}
