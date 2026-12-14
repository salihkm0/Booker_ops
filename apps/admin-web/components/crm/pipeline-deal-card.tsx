"use client";

import { Icon } from "@booker-ops/ui";
import type { LeadRecord } from "../../lib/admin-data";

const NEXT_STAGE: Partial<Record<LeadRecord["stage"], LeadRecord["stage"]>> = {
  "New Lead": "Qualified",
  Qualified: "Proposal Sent",
  "Proposal Sent": "Won",
};

export function PipelineDealCard({
  lead,
  onSelect,
  onAdvanceStage,
  onDragStart,
}: {
  lead: LeadRecord;
  onSelect?: (lead: LeadRecord) => void;
  onAdvanceStage?: (lead: LeadRecord, nextStage: LeadRecord["stage"]) => void;
  onDragStart?: (leadId: string) => void;
}) {
  const nextStage = NEXT_STAGE[lead.stage];

  return (
    <div
      draggable={Boolean(onDragStart)}
      onClick={() => onSelect?.(lead)}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", lead.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart?.(lead.id);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(lead);
        }
      }}
      role="button"
      style={{
        padding: "12px 14px",
        borderRadius: "var(--bo-radius-md)",
        border: "1px solid var(--bo-border)",
        background: "var(--bo-inner)",
        boxShadow: "var(--bo-shadow-xs)",
        cursor: "pointer",
        display: "grid",
        gap: 6,
      }}
      tabIndex={0}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <strong
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--bo-ink)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {lead.company}
        </strong>
        {lead.duplicateRisk ? (
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--bo-amber)",
              flexShrink: 0,
            }}
            title="Possible duplicate"
          />
        ) : null}
      </div>

      <div
        className="bo-muted"
        style={{
          fontSize: 11.5,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {lead.service} · {lead.contact}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 4,
          paddingTop: 8,
          borderTop: "1px solid var(--bo-border)",
          fontSize: 11.5,
        }}
      >
        <strong style={{ fontVariantNumeric: "tabular-nums", color: "var(--bo-ink)" }}>
          {lead.fee}
        </strong>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="bo-muted" style={{ fontSize: 11 }}>
            {lead.source} · {lead.owner}
          </span>
          {nextStage && onAdvanceStage ? (
            <button
              aria-label={`Advance ${lead.company} to ${nextStage}`}
              onClick={(e) => {
                e.stopPropagation();
                onAdvanceStage(lead, nextStage);
              }}
              style={{
                border: "none",
                background: "var(--bo-muted-surface)",
                borderRadius: 5,
                width: 20,
                height: 20,
                display: "inline-grid",
                placeItems: "center",
                cursor: "pointer",
                color: "var(--bo-ink-secondary)",
              }}
              title={`Move to ${nextStage}`}
              type="button"
            >
              <Icon name="chevron-right" size={12} />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
