import { Badge, CardHeader, Progress } from "@booker-ops/ui";
import type { CSSProperties } from "react";
import type { LeadRecord } from "../../lib/admin-data";
import { StatusLabel } from "../shared/record-status";

type PipelineStageHeaderProps = {
  stage: LeadRecord["stage"];
  count: number;
  valueLabel: string;
  sharePct: number;
  accent: string;
};

export function PipelineStageHeader({
  stage,
  count,
  valueLabel,
  sharePct,
  accent,
}: PipelineStageHeaderProps) {
  return (
    <CardHeader>
      <div style={{ width: "100%", display: "grid", gap: 8 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <StatusLabel value={stage} />
          <Badge>{count}</Badge>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            width: "100%",
            fontSize: 11,
          }}
        >
          <strong>{valueLabel}</strong>
          <span className="bo-muted">{sharePct}% of view</span>
        </div>
        <Progress
          barStyle={{ "--bo-blue": accent } as CSSProperties}
          label={`${stage} share of view`}
          value={sharePct}
        />
      </div>
    </CardHeader>
  );
}
