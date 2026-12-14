import {
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  DonutChart,
  Field,
  Input,
  LineChart,
  PageHeader,
  Progress,
  Select,
  Sparkline,
  StatCard,
  Tabs,
  Textarea,
} from "@booker-ops/ui";
export default function DesignSystemPage() {
  return (
    <main>
      <PageHeader
        title="Design system"
        description="Shared foundations and reusable components used across Booker Ops."
        actions={<Badge tone="green">Foundation v0.1</Badge>}
      />
      <div className="bo-grid bo-grid-4" style={{ marginBottom: 18 }}>
        <StatCard
          label="Active clients"
          value="248"
          icon="building"
          detail="+12 this month"
          tone="green"
        />
        <StatCard
          label="Open work"
          value="186"
          icon="briefcase"
          detail="24 due this week"
          tone="blue"
        />
        <StatCard
          label="Needs attention"
          value="19"
          icon="alert"
          detail="6 urgent"
          tone="amber"
        />
        <StatCard
          label="Completed"
          value="1,284"
          icon="check"
          detail="This quarter"
          tone="violet"
        />
      </div>
      <div className="bo-grid bo-grid-2">
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Actions & status</span>
          </CardHeader>
          <CardBody>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
              <Button variant="primary" leadingIcon="plus">
                Primary action
              </Button>
              <Button>Secondary</Button>
              <Button variant="ghost">Ghost action</Button>
              <Button variant="danger">Destructive</Button>
              <Button iconOnly leadingIcon="more" aria-label="More options" />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              <Badge>Default</Badge>
              <Badge tone="blue">In progress</Badge>
              <Badge tone="green">Completed</Badge>
              <Badge tone="amber">Waiting</Badge>
              <Badge tone="violet">Draft</Badge>
              <Badge tone="rose">Overdue</Badge>
              <Badge tone="danger">Blocked</Badge>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">People & progress</span>
          </CardHeader>
          <CardBody>
            <div
              style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}
            >
              <Avatar initials="AK" />
              <Avatar initials="SJ" />
              <Avatar initials="RM" />
              <Avatar initials="+4" />
              <span className="bo-muted" style={{ fontSize: 11 }}>
                7 team members
              </span>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    marginBottom: 6,
                  }}
                >
                  <span>Onboarding completion</span>
                  <strong>78%</strong>
                </div>
                <Progress value={78} />
              </div>
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    marginBottom: 6,
                  }}
                >
                  <span>Monthly work completion</span>
                  <strong>92%</strong>
                </div>
                <Progress value={92} tone="green" />
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Form controls</span>
          </CardHeader>
          <CardBody>
            <div style={{ display: "grid", gap: 13 }}>
              <Field label="Client name">
                <Input placeholder="Enter client or company name" />
              </Field>
              <Field label="Service">
                <Select defaultValue="">
                  <option value="" disabled>
                    Select a service
                  </option>
                  <option>VAT return</option>
                  <option>Monthly bookkeeping</option>
                  <option>Corporate tax</option>
                </Select>
              </Field>
              <Field label="Internal note" hint="Visible to your firm team only">
                <Textarea placeholder="Add context for the team..." />
              </Field>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <Button>Cancel</Button>
                <Button variant="primary">Save changes</Button>
              </div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Navigation patterns</span>
          </CardHeader>
          <CardBody>
            <Tabs
              items={[
                { label: "Overview", value: "overview" },
                { label: "Activity", value: "activity", count: 12 },
                { label: "Documents", value: "documents", count: 4 },
                { label: "Settings", value: "settings" },
              ]}
            />
            <Divider />
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 14 }}>
              Tabs, panels, action bars, and status treatments are shared across staff,
              client and administration surfaces.
            </div>
          </CardBody>
        </Card>
      </div>
      <div className="bo-grid bo-grid-2" style={{ marginTop: 18 }}>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Chart primitives</span>
            <Badge tone="blue">Token-driven</Badge>
          </CardHeader>
          <CardBody>
            <LineChart
              series={[
                { label: "Completed", values: [22, 31, 28, 46, 41, 58, 54, 72, 68, 82] },
                { label: "Created", values: [14, 21, 25, 27, 36, 39, 43, 47, 55, 61] },
              ]}
              labels={["Sep 1", "Sep 8", "Sep 15", "Sep 22", "Sep 29"]}
            />
            <div
              style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}
            >
              <span className="bo-muted" style={{ fontSize: 11 }}>
                Weekly trend
              </span>
              <Sparkline values={[3, 5, 4, 7, 6, 9, 8, 12, 11, 14]} />
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Work distribution</span>
          </CardHeader>
          <CardBody>
            <DonutChart
              centerValue="186"
              centerLabel="Open work"
              segments={[
                { label: "In progress", value: 82, color: "var(--bo-blue)" },
                { label: "Waiting on client", value: 38, color: "var(--bo-violet)" },
                { label: "Under review", value: 42, color: "var(--bo-green)" },
                { label: "Not started", value: 24, color: "var(--bo-amber)" },
              ]}
            />
          </CardBody>
        </Card>
      </div>
    </main>
  );
}
