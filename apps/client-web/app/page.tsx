import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  PageHeader,
  Progress,
  StatCard,
} from "@booker-ops/ui";
export default function ClientPortalLandingPage() {
  return (
    <main>
      <PageHeader
        title="Welcome back, Northwind"
        description="Your finance and compliance work, documents and requests in one place."
        actions={
          <Button variant="primary" leadingIcon="plus">
            New request
          </Button>
        }
      />
      <div className="bo-grid bo-grid-4" style={{ marginBottom: 18 }}>
        <StatCard
          label="Active services"
          value="4"
          icon="briefcase"
          detail="All active"
          tone="green"
        />
        <StatCard
          label="Work in progress"
          value="6"
          icon="clock"
          detail="2 need your input"
          tone="amber"
        />
        <StatCard
          label="Documents"
          value="28"
          icon="file"
          detail="3 expiring soon"
          tone="amber"
        />
        <StatCard
          label="Open requests"
          value="2"
          icon="inbox"
          detail="1 reply needed"
          tone="blue"
        />
      </div>
      <div className="bo-grid bo-grid-2">
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Your work at a glance</span>
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </CardHeader>
          <CardBody>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  November bookkeeping
                </div>
                <strong style={{ fontSize: 17 }}>In progress</strong>
              </div>
              <Badge tone="blue">On track</Badge>
            </div>
            <Progress value={68} />
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 10 }}>
              Next update: Under review · Due 12 Dec 2026
            </div>
          </CardBody>
          <CardBody>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  VAT return · Q4 2026
                </div>
                <strong style={{ fontSize: 17 }}>Waiting on documents</strong>
              </div>
              <Badge tone="amber">Your action</Badge>
            </div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 8 }}>
              Please upload the October bank statement to continue.
            </div>
            <Button size="sm" leadingIcon="upload" style={{ marginTop: 12 }}>
              Upload document
            </Button>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Items that need you</span>
            <Badge tone="amber">2 pending</Badge>
          </CardHeader>
          <CardBody>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span className="bo-org-icon">
                <span style={{ fontSize: 16 }}>↗</span>
              </span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 13 }}>October bank statement</strong>
                <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                  Requested by A. Khan · Due 08 Dec
                </div>
              </div>
              <Badge tone="amber">Pending</Badge>
            </div>
            <div className="bo-divider" style={{ margin: "14px 0" }} />
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span className="bo-org-icon">
                <span style={{ fontSize: 16 }}>⌁</span>
              </span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 13 }}>Trade licence renewal</strong>
                <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                  Expires 22 Dec 2026
                </div>
              </div>
              <Badge tone="rose">Expiring</Badge>
            </div>
          </CardBody>
        </Card>
      </div>
    </main>
  );
}
