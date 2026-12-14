"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  PageHeader,
} from "@booker-ops/ui";
import Link from "next/link";
import { useState } from "react";
import { type LeadRecord } from "../../lib/admin-data";
import { exportToCsv } from "../../lib/export-csv";
import { formatCompactCurrency, getFirmLeads } from "../../lib/firm-data";
import { DonutChart } from "../shared/chart-reveal";
import { KpiRow } from "../shared/kpi-row";
import { AssignOwnerDialog, OwnerCellButton } from "../shared/owner-picker";
import { TablePaginationFooter } from "../shared/table-pagination";
import { useAdminWorkspace, useRouteSearchQuery } from "../shell/admin-workspace-context";
import { AddLeadDialog } from "./add-lead-dialog";
import { CrmMetaDialog } from "./crm-meta-dialog";
import { StatusCell } from "../shared/record-status";
import { CrmPipelineBoard } from "./crm-pipeline-board";
import { LeadDetailDrawer, type LeadTimelineEvent } from "./lead-detail-drawer";
import { MetaLogoIcon } from "./meta-logo-icon";

export type CrmViewMode =
  "overview" | "pipeline" | "leads" | "campaigns" | "assignment-rules" | "meta";

type MetaImportIssue = {
  id: string;
  metaLeadId: string;
  form: string;
  reason: string;
  time: string;
  retried?: boolean;
};

const INITIAL_TIMELINES: Record<string, LeadTimelineEvent[]> = {
  "LD-9041": [
    {
      id: "ev-1",
      type: "Created",
      summary: "Imported via Meta Lead Ads (Campaign: UAE Corporate Tax Q4)",
      actor: "Meta Sync",
      time: "Today, 09:12",
    },
    {
      id: "ev-2",
      type: "Assignment",
      summary: "Auto-assigned to O. Haddad via Round-robin rule",
      actor: "Routing Rule",
      time: "Today, 09:12",
    },
    {
      id: "ev-3",
      type: "Call",
      summary: "Intro call scheduled for 3:30 PM GST with Faisal Al Suwaidi",
      actor: "O. Haddad",
      time: "Today, 10:05",
    },
  ],
  "LD-9039": [
    {
      id: "ev-4",
      type: "Created",
      summary: "Created via Partner Referral",
      actor: "Maya Okafor",
      time: "Dec 04, 11:20",
    },
    {
      id: "ev-5",
      type: "Stage",
      summary: "Moved to Proposal Sent (AED 84,000 retainer)",
      actor: "O. Haddad",
      time: "Dec 06, 15:40",
    },
  ],
};

const INITIAL_META_ERRORS: MetaImportIssue[] = [
  {
    id: "IMP-ERR-104",
    metaLeadId: "meta_lead_88412904",
    form: "UAE Corporate Tax & VAT Q4 Form",
    reason: "Missing phone field format — queued for retry",
    time: "Today, 11:08",
  },
];

const CRM_SUBNAV: Array<{ label: string; href: string; mode: CrmViewMode }> = [
  { label: "Overview", href: "/crm", mode: "overview" },
  { label: "Pipeline", href: "/crm/pipeline", mode: "pipeline" },
  { label: "Leads", href: "/crm/leads", mode: "leads" },
  { label: "Assignment rules", href: "/crm/assignment-rules", mode: "assignment-rules" },
  { label: "Meta Lead Ads", href: "/crm/meta", mode: "meta" },
];

export function CrmWorkspace({ mode }: { mode: CrmViewMode }) {
  const { activeFirm, firmConfig, notify, userProfile } = useAdminWorkspace();
  const [leadsByFirm, setLeadsByFirm] = useState<Record<"uae" | "india", LeadRecord[]>>({
    uae: getFirmLeads("uae"),
    india: getFirmLeads("india"),
  });
  const leads = leadsByFirm[activeFirm];
  const [timelines, setTimelines] =
    useState<Record<string, LeadTimelineEvent[]>>(INITIAL_TIMELINES);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);

  const [metaLinked, setMetaLinked] = useState(false);
  const [metaOpen, setMetaOpen] = useState(false);
  const [metaPage, setMetaPage] = useState(
    activeFirm === "india" ? "Booker Ops Advisory India" : "Booker Ops Advisory UAE",
  );
  const [metaForm, setMetaForm] = useState(
    activeFirm === "india"
      ? "India GST & Startup Tax Q3"
      : "UAE Corporate Tax & VAT Q4 Form",
  );
  const [metaErrors, setMetaErrors] = useState<MetaImportIssue[]>(INITIAL_META_ERRORS);

  const { query: search, setQuery: handleSearchChange } = useRouteSearchQuery({
    onAppliedOrReset: () => setSelectedLead(null),
    onOpenId: (id) => {
      const matched = leads.find((l) => l.id === id);
      if (matched) setSelectedLead(matched);
    },
  });
  const [sourceFilter, setSourceFilter] = useState<string | null>(null);
  const [stageFilter, setStageFilter] = useState<LeadRecord["stage"] | null>(null);
  const [duplicateOnly, setDuplicateOnly] = useState(false);
  const [sortKey, setSortKey] = useState<
    "company" | "source" | "owner" | "stage" | "followUp" | "fee" | null
  >(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [showLost, setShowLost] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [assigningLead, setAssigningLead] = useState<LeadRecord | null>(null);
  const [leadsPage, setLeadsPage] = useState(1);
  const leadsPageSize = 8;
  const [roundRobin, setRoundRobin] = useState<Record<string, boolean>>(() =>
    activeFirm === "india"
      ? {
          "K. Mehra": true,
          "N. Kulkarni": true,
          "P. Sharma": true,
          "R. Joshi": false,
        }
      : {
          "O. Haddad": true,
          "L. Nasser": true,
          "K. Taha": true,
          "N. Al Din": false,
        },
  );

  const feeNumber = (fee: string) => Number(fee.replace(/[^0-9.]/g, "")) || 0;

  const filteredLeads = leads
    .filter((lead) => {
      if (sourceFilter && lead.source !== sourceFilter) return false;
      if (stageFilter && lead.stage !== stageFilter) return false;
      if (duplicateOnly && !lead.duplicateRisk) return false;
      if (!search.trim()) return true;
      const tokens = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const hay =
        `${lead.id} ${lead.company} ${lead.contact} ${lead.campaign} ${lead.service} ${lead.stage} ${lead.source}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    })
    .sort((a, b) => {
      if (!sortKey) return 0;
      const cmp =
        sortKey === "fee"
          ? feeNumber(a.fee) - feeNumber(b.fee)
          : a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });

  function toggleSort(
    key: "company" | "source" | "owner" | "stage" | "followUp" | "fee",
  ) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
    }
  }

  function appendTimeline(leadId: string, event: Omit<LeadTimelineEvent, "id" | "time">) {
    setTimelines((prev) => ({
      ...prev,
      [leadId]: [
        { ...event, id: `ev-${Date.now()}`, time: "Just now" },
        ...(prev[leadId] ?? []),
      ],
    }));
  }

  function handleUpdateLead(
    leadId: string,
    patch: Partial<LeadRecord>,
    timelineNote: string,
  ) {
    setLeadsByFirm((prev) => ({
      ...prev,
      [activeFirm]: prev[activeFirm].map((l) =>
        l.id === leadId ? { ...l, ...patch } : l,
      ),
    }));
    setSelectedLead((prev) =>
      prev && prev.id === leadId ? { ...prev, ...patch } : prev,
    );
    appendTimeline(leadId, {
      type: patch.owner ? "Assignment" : "Stage",
      summary: timelineNote,
      actor: userProfile.user,
    });
    notify(`${leadId}: ${timelineNote}`);
  }

  function handleConvertWon(lead: LeadRecord) {
    const custId = `CUST-${Math.floor(1145 + Math.random() * 800)}`;
    handleUpdateLead(
      lead.id,
      { stage: "Won", followUp: `Converted · ${custId}` },
      `Converted Won lead to ${custId} and started Onboarding checklist`,
    );
  }
  const activeLeadsPool = leads.filter((l) => l.stage !== "Lost");
  const totalPipelineAmount = activeLeadsPool.reduce(
    (sum, l) => sum + feeNumber(l.fee),
    0,
  );
  const wonPipelineAmount = leads
    .filter((l) => l.stage === "Won")
    .reduce((sum, l) => sum + feeNumber(l.fee), 0);
  const sumSourceValue = (source: LeadRecord["source"]) =>
    Math.max(
      1,
      Math.round(
        activeLeadsPool
          .filter((l) => l.source === source)
          .reduce((sum, l) => sum + feeNumber(l.fee), 0) / 1000,
      ),
    );

  const activeTimeline = selectedLead
    ? (timelines[selectedLead.id] ?? [
        {
          id: "default-1",
          type: "Created" as const,
          summary: `Lead captured from ${selectedLead.source} (${selectedLead.campaign})`,
          actor: selectedLead.owner,
          time: selectedLead.followUp,
        },
      ])
    : [];

  return (
    <main className="bo-data-workspace">
      <PageHeader
        actions={
          <>
            <Button
              onClick={() => setMetaOpen(true)}
              variant={metaLinked ? "secondary" : "primary"}
            >
              <MetaLogoIcon size={15} />
              <span>{metaLinked ? "Meta Linked" : "Connect Meta"}</span>
            </Button>
            <Button
              leadingIcon="download"
              onClick={() => {
                exportToCsv(
                  "booker-ops-crm-leads.csv",
                  [
                    "ID",
                    "Company",
                    "Contact",
                    "Source",
                    "Campaign",
                    "Owner",
                    "Stage",
                    "Est. Fee",
                  ],
                  filteredLeads.map((l) => [
                    l.id,
                    l.company,
                    l.contact,
                    l.source,
                    l.campaign,
                    l.owner,
                    l.stage,
                    l.fee,
                  ]),
                );
                notify(`Exported ${filteredLeads.length} leads`);
              }}
            >
              Export
            </Button>
            <Button leadingIcon="plus" onClick={() => setAddOpen(true)} variant="primary">
              Add lead
            </Button>
          </>
        }
        description="Track inbound Meta Ads, referrals, duplicate checks, lead timelines and onboarding conversions."
        title="CRM & Lead Pipeline"
      />

      <nav
        aria-label="CRM sections"
        style={{
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          marginBottom: 16,
          paddingBottom: 10,
          borderBottom: "1px solid var(--bo-border)",
        }}
      >
        {CRM_SUBNAV.map((item) => (
          <Link
            className={`bo-button bo-button-sm ${mode === item.mode ? "bo-button-primary" : ""}`}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <KpiRow
        metrics={[
          {
            label: "Active pipeline",
            value: formatCompactCurrency(totalPipelineAmount, firmConfig.currency),
            detail: `${activeLeadsPool.length} open/won deals`,
            icon: "chart",
            tone: "blue",
            active: !sourceFilter && !stageFilter && !duplicateOnly,
            onClick: () => {
              setSourceFilter(null);
              setStageFilter(null);
              setDuplicateOnly(false);
            },
          },
          {
            label: "Meta Ads leads",
            value: String(leads.filter((l) => l.source === "Meta Ads").length),
            detail: "Idempotent sync",
            icon: "meta",
            tone: "violet",
            active: sourceFilter === "Meta Ads" && !stageFilter && !duplicateOnly,
            onClick: () => {
              const isOnlyMeta =
                sourceFilter === "Meta Ads" && !stageFilter && !duplicateOnly;
              setSourceFilter(isOnlyMeta ? null : "Meta Ads");
              setStageFilter(null);
              setDuplicateOnly(false);
            },
          },
          {
            label: "Won this month",
            value: formatCompactCurrency(wonPipelineAmount, firmConfig.currency),
            detail: `${leads.filter((l) => l.stage === "Won").length} converted`,
            icon: "check",
            tone: "green",
            active: stageFilter === "Won" && !sourceFilter && !duplicateOnly,
            onClick: () => {
              const isOnlyWon = stageFilter === "Won" && !sourceFilter && !duplicateOnly;
              setStageFilter(isOnlyWon ? null : "Won");
              setSourceFilter(null);
              setDuplicateOnly(false);
            },
          },
          {
            label: "Duplicate alerts",
            value: String(leads.filter((l) => l.duplicateRisk).length),
            detail: "Phone / email check",
            icon: "alert",
            tone: "amber",
            active: duplicateOnly && !sourceFilter && !stageFilter,
            onClick: () => {
              const isOnlyDuplicate = duplicateOnly && !sourceFilter && !stageFilter;
              setDuplicateOnly(!isOnlyDuplicate);
              setSourceFilter(null);
              setStageFilter(null);
            },
          },
        ]}
      />

      {(mode === "overview" || mode === "meta") && (
        <Card style={{ marginBottom: 18 }}>
          <CardHeader>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="bo-org-icon">
                <MetaLogoIcon size={18} />
              </span>
              <div>
                <div className="bo-panel-title">
                  Meta Business &amp; Lead Ads Integration
                </div>
                <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                  {metaLinked
                    ? `Connected to ${metaPage} · Form: ${metaForm} · Last sync: Today, 11:10 GST`
                    : "No Meta Business account linked yet. Connect one authorized Facebook Page to sync Lead Ads."}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Badge tone={metaLinked ? "green" : "neutral"}>
                {metaLinked ? "Connected" : "Not linked"}
              </Badge>
              <Button
                onClick={() => setMetaOpen(true)}
                size="sm"
                variant={metaLinked ? "secondary" : "primary"}
              >
                <MetaLogoIcon size={14} />
                <span>{metaLinked ? "Manage Meta Link" : "Connect Meta"}</span>
              </Button>
            </div>
          </CardHeader>

          {mode === "meta" ? (
            <CardBody style={{ display: "grid", gap: 10 }}>
              <strong style={{ fontSize: 12.5 }}>Webhook Import &amp; Retry Log</strong>
              {metaErrors.map((err) => (
                <div
                  key={err.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: "var(--bo-radius-md)",
                    border: "1px solid var(--bo-border)",
                    background: "var(--bo-canvas)",
                    fontSize: 12,
                  }}
                >
                  <div>
                    <strong>{err.id}</strong> · {err.metaLeadId}
                    <div className="bo-muted" style={{ fontSize: 11 }}>
                      {err.form} · {err.reason} ({err.time})
                    </div>
                  </div>
                  <Button
                    disabled={Boolean(err.retried)}
                    onClick={() => {
                      setMetaErrors((prev) =>
                        prev.map((item) =>
                          item.id === err.id
                            ? { ...item, retried: true, reason: "Re-imported cleanly" }
                            : item,
                        ),
                      );
                      notify(`Retried ${err.metaLeadId} via webhook idempotency handler`);
                    }}
                    size="sm"
                    variant={err.retried ? "ghost" : "secondary"}
                  >
                    {err.retried ? "Synced" : "Retry import"}
                  </Button>
                </div>
              ))}
            </CardBody>
          ) : null}
        </Card>
      )}

      {mode === "overview" && (
        <div className="bo-grid bo-grid-2" style={{ marginBottom: 18 }}>
          <Card>
            <CardHeader>
              <span className="bo-panel-title">Pipeline by source</span>
            </CardHeader>
            <CardBody>
              <DonutChart
                chartId="pipeline-source"
                centerLabel="Total value"
                centerValue={formatCompactCurrency(
                  totalPipelineAmount,
                  firmConfig.currency,
                )}
                onSelectSegment={(seg) => setSourceFilter(seg)}
                segments={[
                  {
                    label: "Meta Ads",
                    value: sumSourceValue("Meta Ads"),
                    color: "var(--bo-blue)",
                  },
                  {
                    label: "Referral",
                    value: sumSourceValue("Referral"),
                    color: "var(--bo-violet)",
                  },
                  {
                    label: "Website",
                    value: sumSourceValue("Website"),
                    color: "var(--bo-green)",
                  },
                  {
                    label: "Walk-in",
                    value: sumSourceValue("Walk-in"),
                    color: "var(--bo-amber)",
                  },
                ]}
                selectedSegment={sourceFilter}
              />
            </CardBody>
          </Card>
          <Card>
            <CardHeader>
              <span className="bo-panel-title">Automated assignment &amp; hygiene</span>
            </CardHeader>
            <CardBody style={{ display: "grid", gap: 6 }}>
              <Link
                className="bo-nav-link"
                href="/crm/assignment-rules"
                style={{
                  justifyContent: "space-between",
                  padding: "6px 8px",
                  minHeight: 32,
                }}
              >
                <span style={{ fontSize: 13 }}>Default Meta Ads routing</span>
                <Badge tone="blue">
                  Round-robin ({Object.values(roundRobin).filter(Boolean).length} active)
                </Badge>
              </Link>
              <button
                className="bo-nav-link"
                onClick={() => setDuplicateOnly((prev) => !prev)}
                style={{
                  width: "100%",
                  border: 0,
                  background: duplicateOnly ? "var(--bo-active)" : "transparent",
                  justifyContent: "space-between",
                  padding: "6px 8px",
                  minHeight: 32,
                  cursor: "pointer",
                  textAlign: "left",
                }}
                type="button"
              >
                <span style={{ fontSize: 13 }}>Duplicate detection keys</span>
                <Badge tone="neutral">Phone + Email + Trade License</Badge>
              </button>
              <Link
                className="bo-nav-link"
                href="/crm/meta"
                style={{
                  justifyContent: "space-between",
                  padding: "6px 8px",
                  minHeight: 32,
                }}
              >
                <span style={{ fontSize: 13 }}>Idempotency guard</span>
                <Badge tone="neutral">Meta Lead ID</Badge>
              </Link>
            </CardBody>
          </Card>
        </div>
      )}

      {mode === "pipeline" && (
        <CrmPipelineBoard
          currency={firmConfig.currency}
          leads={leads}
          onMoveStage={(lead, nextStage) =>
            handleUpdateLead(
              lead.id,
              { stage: nextStage },
              `Moved pipeline stage to ${nextStage}`,
            )
          }
          onSelectLead={(lead) => setSelectedLead(lead)}
          onShowLostChange={setShowLost}
          showLost={showLost}
        />
      )}

      {(mode === "overview" || mode === "leads") && (
        <Card>
          <CardHeader>
            <div>
              <div className="bo-panel-title">Leads directory</div>
              <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                Click any lead to inspect its activity timeline, duplicate checks or
                convert to onboarding
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Input
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search lead, contact or campaign..."
                style={{ width: 250, minHeight: 34 }}
                value={search}
              />
              {search.trim().length > 0 ? (
                <Button onClick={() => handleSearchChange("")} size="sm" variant="ghost">
                  Clear
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <div className="bo-table-wrap">
            <table className="bo-table">
              <thead>
                <tr>
                  <th>
                    <button
                      className="bo-th-sort"
                      onClick={() => toggleSort("company")}
                      type="button"
                    >
                      Lead / Company
                      {sortKey === "company" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                  <th>
                    <button
                      className="bo-th-sort"
                      onClick={() => toggleSort("source")}
                      type="button"
                    >
                      Source / Campaign
                      {sortKey === "source" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                  <th>
                    <button
                      className="bo-th-sort"
                      onClick={() => toggleSort("owner")}
                      type="button"
                    >
                      Owner{sortKey === "owner" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                  <th>
                    <button
                      className="bo-th-sort"
                      onClick={() => toggleSort("stage")}
                      type="button"
                    >
                      Stage{sortKey === "stage" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                  <th>
                    <button
                      className="bo-th-sort"
                      onClick={() => toggleSort("followUp")}
                      type="button"
                    >
                      Follow-up
                      {sortKey === "followUp" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                  <th style={{ textAlign: "right" }}>
                    <button
                      className="bo-th-sort"
                      onClick={() => toggleSort("fee")}
                      style={{ marginLeft: "auto" }}
                      type="button"
                    >
                      Est. Fee{sortKey === "fee" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads
                  .slice(
                    (Math.min(leadsPage, Math.max(1, Math.ceil(filteredLeads.length / leadsPageSize))) - 1) *
                      leadsPageSize,
                    Math.min(leadsPage, Math.max(1, Math.ceil(filteredLeads.length / leadsPageSize))) *
                      leadsPageSize,
                  )
                  .map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedLead(row)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <div>
                        <strong>
                          <button
                            type="button"
                            className="bo-record-link"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedLead(row);
                            }}
                          >
                            {row.company}
                          </button>{" "}
                          {row.duplicateRisk ? (
                            <Badge tone="amber">Duplicate check</Badge>
                          ) : null}
                        </strong>
                        <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                          {row.id} · {row.contact} · {row.phone}
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{row.source}</strong>
                      <div className="bo-muted" style={{ fontSize: 11, marginTop: 2 }}>
                        {row.campaign}
                      </div>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <OwnerCellButton
                        editable
                        onClick={() => setAssigningLead(row)}
                        owner={row.owner}
                      />
                    </td>
                    <StatusCell value={row.stage} />
                    <td>{row.followUp}</td>
                    <td style={{ textAlign: "right" }}>
                      <strong>{row.fee}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePaginationFooter
            onPageChange={setLeadsPage}
            page={leadsPage}
            pageSize={leadsPageSize}
            totalItems={filteredLeads.length}
          />
        </Card>
      )}

      {mode === "assignment-rules" && (
        <Card>
          <CardHeader>
            <span className="bo-panel-title">Round-robin sales eligibility</span>
          </CardHeader>
          <CardBody>
            <div className="bo-grid bo-grid-2">
              {Object.entries(roundRobin).map(([person, active]) => (
                <button
                  className="bo-org-switcher"
                  key={person}
                  onClick={() => {
                    setRoundRobin((prev) => ({ ...prev, [person]: !prev[person] }));
                    notify(`Updated ${person} round-robin status`);
                  }}
                  type="button"
                >
                  <span className="bo-org-copy">
                    <strong>{person}</strong>
                    <span>
                      Sales ·{" "}
                      {activeFirm === "india" ? "Mumbai / BLR Desk" : "Dubai Desk"}
                    </span>
                  </span>
                  <Badge tone={active ? "green" : "neutral"}>
                    {active ? "Active in rotation" : "Paused"}
                  </Badge>
                </button>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      <LeadDetailDrawer
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onConvertWon={handleConvertWon}
        onLogActivity={(leadId, type, summary) => {
          appendTimeline(leadId, { type, summary, actor: userProfile.user });
          notify(`Logged ${type.toLowerCase()} on ${leadId}`);
        }}
        onUpdateLead={handleUpdateLead}
        owners={Object.keys(roundRobin)}
        timeline={activeTimeline}
      />

      <AssignOwnerDialog
        currentOwner={assigningLead?.owner ?? Object.keys(roundRobin)[0] ?? "A. Khan"}
        key={assigningLead ? `assign-lead-${assigningLead.id}` : "assign-lead-closed"}
        onClose={() => setAssigningLead(null)}
        onConfirm={(nextOwner) => {
          if (!assigningLead) return;
          handleUpdateLead(
            assigningLead.id,
            { owner: nextOwner },
            `Reassigned owner to ${nextOwner}`,
          );
        }}
        open={assigningLead !== null}
        owners={Object.keys(roundRobin)}
        recordLabel={assigningLead ? `${assigningLead.id} · ${assigningLead.company}` : ""}
      />

      <AddLeadDialog
        currency={firmConfig.currency}
        existingLeads={leads}
        onClose={() => setAddOpen(false)}
        onCreateLead={(input) => {
          const id = `LD-${Math.floor(9047 + Math.random() * 900)}`;
          const activeAssignees = Object.entries(roundRobin)
            .filter(([, active]) => active)
            .map(([name]) => name);
          const owner =
            activeAssignees[leads.length % Math.max(activeAssignees.length, 1)] ??
            "O. Haddad";
          const created: LeadRecord = {
            id,
            ...input,
            campaign: input.source === "Meta Ads" ? metaForm : "Manual / Inbound",
            stage: "New Lead",
            owner,
            followUp: "Tomorrow, 10:00 AM",
          };
          setLeadsByFirm((prev) => ({
            ...prev,
            [activeFirm]: [created, ...prev[activeFirm]],
          }));
          appendTimeline(id, {
            type: "Created",
            summary: `Captured via ${input.source} · Auto-assigned to ${owner}`,
            actor: userProfile.user,
          });
          setAddOpen(false);
          notify(`Created ${id} (${created.company}) assigned to ${owner}`);
        }}
        open={addOpen}
      />

      <CrmMetaDialog
        form={metaForm}
        linked={metaLinked}
        onClose={() => setMetaOpen(false)}
        onConnect={() => {
          setMetaLinked(true);
          setMetaOpen(false);
          notify(`Connected Meta Page: ${metaPage}`);
        }}
        onDisconnect={() => {
          setMetaLinked(false);
          setMetaOpen(false);
          notify("Meta Lead Ads integration disconnected");
        }}
        onFormChange={setMetaForm}
        onPageChange={setMetaPage}
        open={metaOpen}
        page={metaPage}
      />
    </main>
  );
}
