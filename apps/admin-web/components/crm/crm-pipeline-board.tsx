"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Icon,
} from "@booker-ops/ui";
import { useMemo, useState } from "react";
import type { LeadRecord } from "../../lib/admin-data";
import { formatCompactCurrency } from "../../lib/firm-data";
import { ProgressGroup } from "../shared/chart-reveal";
import { StatusLabel } from "../shared/record-status";
import { PipelineDealCard } from "./pipeline-deal-card";
import { PipelineStageHeader } from "./pipeline-stage-header";
import {
  PipelineToolbar,
  type PipelineLayout,
  type PipelineSortKey,
} from "./pipeline-toolbar";

const STAGE_ACCENT: Record<LeadRecord["stage"], string> = {
  "New Lead": "#3369cd",
  Qualified: "#087782",
  "Proposal Sent": "#3369cd",
  Won: "#198460",
  Lost: "#c14245",
};

function parseFeeValue(fee: string): number {
  const digits = fee.replace(/[^0-9.]/g, "");
  return Number(digits) || 0;
}

const INITIAL_COLUMN_LIMIT = 4;

export function CrmPipelineBoard({
  leads,
  currency = "AED",
  showLost = false,
  onShowLostChange,
  onSelectLead,
  onMoveStage,
}: {
  leads: LeadRecord[];
  currency?: "AED" | "INR";
  showLost?: boolean;
  onShowLostChange?: (show: boolean) => void;
  onSelectLead?: (lead: LeadRecord) => void;
  onMoveStage?: (lead: LeadRecord, nextStage: LeadRecord["stage"]) => void;
}) {
  const [search, setSearch] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [sortBy, setSortBy] = useState<PipelineSortKey>("fee-desc");
  const [layout, setLayout] = useState<PipelineLayout>("list");
  const [internalShowLost, setInternalShowLost] = useState(showLost);

  const [dragLeadId, setDragLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadRecord["stage"] | null>(null);
  const [columnLimits, setColumnLimits] = useState<Record<string, number>>({});
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const effectiveShowLost = onShowLostChange ? showLost : internalShowLost;
  const handleShowLost = onShowLostChange ?? setInternalShowLost;

  const stages: LeadRecord["stage"][] = effectiveShowLost
    ? ["New Lead", "Qualified", "Proposal Sent", "Won", "Lost"]
    : ["New Lead", "Qualified", "Proposal Sent", "Won"];

  const owners = useMemo(
    () => Array.from(new Set(leads.map((l) => l.owner))).sort(),
    [leads],
  );

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = leads.filter((lead) => {
      if (!effectiveShowLost && lead.stage === "Lost") return false;
      if (ownerFilter !== "All" && lead.owner !== ownerFilter) return false;
      if (sourceFilter !== "All" && lead.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        lead.id.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.contact.toLowerCase().includes(q) ||
        lead.service.toLowerCase().includes(q) ||
        lead.campaign.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "fee-desc") return parseFeeValue(b.fee) - parseFeeValue(a.fee);
      if (sortBy === "fee-asc") return parseFeeValue(a.fee) - parseFeeValue(b.fee);
      return b.id.localeCompare(a.id);
    });
  }, [effectiveShowLost, leads, ownerFilter, search, sortBy, sourceFilter]);

  const totalFilteredValue = filteredAndSorted.reduce(
    (sum, item) => sum + parseFeeValue(item.fee),
    0,
  );

  function resetFilters() {
    setSearch("");
    setOwnerFilter("All");
    setSourceFilter("All");
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <PipelineToolbar
        filteredCount={filteredAndSorted.length}
        filteredValueLabel={formatCompactCurrency(totalFilteredValue, currency)}
        layout={layout}
        onLayoutChange={setLayout}
        onOwnerFilterChange={setOwnerFilter}
        onResetFilters={resetFilters}
        onSearchChange={setSearch}
        onShowLostChange={handleShowLost}
        onSortByChange={setSortBy}
        onSourceFilterChange={setSourceFilter}
        ownerFilter={ownerFilter}
        owners={owners}
        search={search}
        showLost={effectiveShowLost}
        sortBy={sortBy}
        sourceFilter={sourceFilter}
        totalCount={leads.length}
      />

      {layout === "board" ? (
        <ProgressGroup
          chartId="pipeline-stages"
          ready={filteredAndSorted.length > 0}
          viewKey={filteredAndSorted}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${stages.length}, minmax(280px, 1fr))`,
            gap: 14,
            overflowX: "auto",
            paddingBottom: 6,
            alignItems: "start",
          }}
        >
          {stages.map((stage) => {
            const stageItems = filteredAndSorted.filter((l) => l.stage === stage);
            const stageValue = stageItems.reduce(
              (sum, l) => sum + parseFeeValue(l.fee),
              0,
            );
            const sharePct =
              totalFilteredValue > 0
                ? Math.round((stageValue / totalFilteredValue) * 100)
                : 0;

            const isFiltering =
              Boolean(search.trim()) || ownerFilter !== "All" || sourceFilter !== "All";
            const limit = isFiltering
              ? stageItems.length
              : (columnLimits[stage] ?? INITIAL_COLUMN_LIMIT);
            const visibleItems = stageItems.slice(0, limit);
            const remaining = Math.max(0, stageItems.length - visibleItems.length);
            const isDropTarget = dragOverStage === stage;

            return (
              <Card
                key={stage}
                onDragLeave={() => {
                  if (dragOverStage === stage) setDragOverStage(null);
                }}
                onDragOver={(e) => {
                  if (!onMoveStage) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverStage !== stage) setDragOverStage(stage);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData("text/plain") || dragLeadId;
                  setDragOverStage(null);
                  setDragLeadId(null);
                  if (!droppedId || !onMoveStage) return;
                  const lead = leads.find((item) => item.id === droppedId);
                  if (lead && lead.stage !== stage) {
                    onMoveStage(lead, stage);
                  }
                }}
                style={{
                  outline: isDropTarget ? "2px solid var(--bo-blue)" : "none",
                }}
              >
                <PipelineStageHeader
                  stage={stage}
                  count={stageItems.length}
                  valueLabel={formatCompactCurrency(stageValue, currency)}
                  sharePct={sharePct}
                  accent={STAGE_ACCENT[stage]}
                />

                <CardBody
                  style={{
                    display: "grid",
                    gap: 10,
                    maxHeight: 520,
                    overflowY: "auto",
                    padding: 12,
                    background: "var(--bo-canvas)",
                    alignContent: "start",
                  }}
                >
                  {visibleItems.length > 0 ? (
                    visibleItems.map((lead) => (
                      <PipelineDealCard
                        key={lead.id}
                        lead={lead}
                        {...(onMoveStage ? { onAdvanceStage: onMoveStage } : {})}
                        {...(onMoveStage
                          ? { onDragStart: (id) => setDragLeadId(id) }
                          : {})}
                        {...(onSelectLead ? { onSelect: onSelectLead } : {})}
                      />
                    ))
                  ) : (
                    <div
                      className="bo-muted"
                      style={{
                        padding: "24px 10px",
                        textAlign: "center",
                        fontSize: 11.5,
                        border: "1px dashed var(--bo-border)",
                        borderRadius: "var(--bo-radius-md)",
                      }}
                    >
                      No deals in {stage}
                    </div>
                  )}

                  {remaining > 0 ? (
                    <Button
                      onClick={() =>
                        setColumnLimits((prev) => ({
                          ...prev,
                          [stage]: (prev[stage] ?? INITIAL_COLUMN_LIMIT) + 8,
                        }))
                      }
                      size="sm"
                      style={{ width: "100%", marginTop: 2 }}
                      variant="secondary"
                    >
                      Show {Math.min(remaining, 8)} more ({remaining} remaining)
                    </Button>
                  ) : null}
                </CardBody>
              </Card>
            );
          })}
        </ProgressGroup>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {filteredAndSorted.length === 0 ? (
            <Card>
              <CardBody>
                <EmptyState
                  description="Try clearing search or filter dropdowns to see pipeline stages."
                  icon="search"
                  title="No matching pipeline deals"
                />
              </CardBody>
            </Card>
          ) : (
            stages.map((stage) => {
              const stageItems = filteredAndSorted.filter((l) => l.stage === stage);
              const stageValue = stageItems.reduce(
                (sum, l) => sum + parseFeeValue(l.fee),
                0,
              );
              const isCollapsed = Boolean(collapsedGroups[stage]);

              return (
                <Card
                  key={stage}
                  style={{ borderLeft: `3px solid ${STAGE_ACCENT[stage]}` }}
                >
                  <CardHeader>
                    <button
                      onClick={() =>
                        setCollapsedGroups((prev) => ({ ...prev, [stage]: !prev[stage] }))
                      }
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        border: 0,
                        background: "transparent",
                        padding: 0,
                        cursor: "pointer",
                        color: "var(--bo-ink)",
                      }}
                      type="button"
                    >
                      <Icon
                        name={isCollapsed ? "chevron-right" : "chevron-down"}
                        size={14}
                      />
                      <StatusLabel value={stage} />
                      <Badge>{stageItems.length}</Badge>
                    </button>
                    <strong style={{ fontSize: 13 }}>
                      {formatCompactCurrency(stageValue, currency)}
                    </strong>
                  </CardHeader>

                  {!isCollapsed && stageItems.length > 0 ? (
                    <div className="bo-table-wrap">
                      <table className="bo-table">
                        <thead>
                          <tr>
                            <th>Deal / Company</th>
                            <th>Service</th>
                            <th>Source</th>
                            <th>Owner</th>
                            <th>Follow-up</th>
                            <th style={{ textAlign: "right" }}>Est. Fee</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stageItems.map((lead) => (
                            <tr
                              key={lead.id}
                              onClick={() => onSelectLead?.(lead)}
                              style={{ cursor: "pointer" }}
                            >
                              <td>
                                <strong>
                                  {lead.company}{" "}
                                  {lead.duplicateRisk ? (
                                    <Badge tone="amber">Dup</Badge>
                                  ) : null}
                                </strong>
                                <div className="bo-muted" style={{ fontSize: 11 }}>
                                  {lead.id} · {lead.contact}
                                </div>
                              </td>
                              <td>{lead.service}</td>
                              <td>
                                <Badge
                                  tone={lead.source === "Meta Ads" ? "blue" : "neutral"}
                                >
                                  {lead.source}
                                </Badge>
                              </td>
                              <td>{lead.owner}</td>
                              <td>{lead.followUp}</td>
                              <td style={{ textAlign: "right" }}>
                                <strong>{lead.fee}</strong>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
