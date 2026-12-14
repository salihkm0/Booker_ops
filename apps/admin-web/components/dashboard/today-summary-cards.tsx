"use client";

import { Badge, Button, Card, CardBody, CardHeader, Progress } from "@booker-ops/ui";
import { useRouter } from "next/navigation";
import { ProgressGroup } from "../shared/chart-reveal";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

type WorkCounts = {
  completedCount: number;
  remainingCount: number;
};

export function TodaySummaryCards({ completedCount, remainingCount }: WorkCounts) {
  const total = completedCount + remainingCount;
  const completionPct = total ? Math.round((completedCount / total) * 100) : 0;

  return (
    <ProgressGroup
      chartId="today-progress"
      className="bo-grid bo-grid-3"
      style={{ marginBottom: 20 }}
      viewKey={completionPct}
    >
      <WorkCompletionCard
        completedCount={completedCount}
        remainingCount={remainingCount}
        completionPct={completionPct}
      />
      <OnboardingProgressCard />
      <DocumentExpiryCard />
    </ProgressGroup>
  );
}

function WorkCompletionCard({
  completedCount,
  remainingCount,
  completionPct,
}: WorkCounts & { completionPct: number }) {
  return (
    <Card>
      <CardHeader>
        <span className="bo-panel-title">Work completion</span>
        <Badge tone="green">+8.4% this month</Badge>
      </CardHeader>
      <CardBody>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
          <strong
            style={{
              fontSize: 28,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {completionPct}%
          </strong>
          <span className="bo-muted" style={{ fontSize: 12 }}>
            of due work completed
          </span>
        </div>
        <Progress label="Work completion" value={completionPct} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 12,
            fontSize: 11.5,
          }}
        >
          <span className="bo-muted">Completed {completedCount}</span>
          <span className="bo-muted">Remaining {remainingCount}</span>
        </div>
        <div className="bo-summary-meta-grid">
          <div className="bo-summary-meta-cell">
            <span>On-time SLA</span>
            <strong>94.2%</strong>
          </div>
          <div className="bo-summary-meta-cell">
            <span>Avg turnaround</span>
            <strong>1.8 days</strong>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function OnboardingProgressCard() {
  const router = useRouter();
  return (
    <Card>
      <CardHeader>
        <span className="bo-panel-title">Onboarding progress</span>
        <Button
          onClick={() => router.push("/onboarding", { scroll: true })}
          size="sm"
          variant="ghost"
        >
          View all
        </Button>
      </CardHeader>
      <CardBody>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <strong style={{ fontSize: 28, fontVariantNumeric: "tabular-nums" }}>12</strong>
          <Badge tone="amber">4 blocked</Badge>
        </div>
        <div className="bo-muted" style={{ fontSize: 12, marginBottom: 10 }}>
          New clients currently being onboarded
        </div>
        <Progress label="Onboarding progress" value={67} />
        <div className="bo-summary-meta-grid">
          <div className="bo-summary-meta-cell">
            <span>Ready to assign</span>
            <strong>8 clients</strong>
          </div>
          <div className="bo-summary-meta-cell">
            <span>Awaiting docs</span>
            <strong>4 clients</strong>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function DocumentExpiryCard() {
  const router = useRouter();
  const { activeFirm } = useAdminWorkspace();
  return (
    <Card>
      <CardHeader>
        <span className="bo-panel-title">Document expiry</span>
        <Button
          onClick={() => router.push("/documents", { scroll: true })}
          size="sm"
          variant="ghost"
        >
          Open register
        </Button>
      </CardHeader>
      <CardBody>
        <div style={{ display: "flex", gap: 24 }}>
          <div>
            <strong style={{ fontSize: 28, fontVariantNumeric: "tabular-nums" }}>
              9
            </strong>
            <div className="bo-muted" style={{ fontSize: 12 }}>
              Next 30 days
            </div>
          </div>
          <div>
            <strong
              style={{
                fontSize: 28,
                color: "var(--bo-danger)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              2
            </strong>
            <div className="bo-muted" style={{ fontSize: 12 }}>
              Already expired
            </div>
          </div>
        </div>
        <div style={{ marginTop: 13 }}>
          <Badge tone="danger">Action required</Badge>
          <span className="bo-muted" style={{ fontSize: 11.5, marginLeft: 8 }}>
            {activeFirm === "india"
              ? "GSTIN, DSC and MSME Udyam"
              : "TRN and trade licence"}
          </span>
        </div>
        <div className="bo-summary-meta-grid">
          <div className="bo-summary-meta-cell">
            <span>Expiring &lt;7 days</span>
            <strong>4 docs</strong>
          </div>
          <div className="bo-summary-meta-cell">
            <span>Renewals queued</span>
            <strong>7 clients</strong>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
