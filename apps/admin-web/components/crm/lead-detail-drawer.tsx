"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  Drawer,
  Field,
  Input,
  Select,
  Textarea,
} from "@booker-ops/ui";
import { useState } from "react";
import type { LeadRecord } from "../../lib/admin-data";
import { StatusEditor } from "../shared/record-status";

export type LeadTimelineEvent = {
  id: string;
  type: "Created" | "Call" | "Meeting" | "Note" | "Stage" | "Assignment";
  summary: string;
  actor: string;
  time: string;
};

export function LeadDetailDrawer({
  lead,
  owners = ["O. Haddad", "L. Nasser", "K. Taha"],
  timeline,
  onClose,
  onUpdateLead,
  onLogActivity,
  onConvertWon,
}: {
  lead: LeadRecord | null;
  owners?: string[];
  timeline: LeadTimelineEvent[];
  onClose: () => void;
  onUpdateLead: (
    leadId: string,
    patch: Partial<LeadRecord>,
    timelineNote: string,
  ) => void;
  onLogActivity: (
    leadId: string,
    type: "Call" | "Meeting" | "Note",
    summary: string,
  ) => void;
  onConvertWon: (lead: LeadRecord) => void;
}) {
  const [activityType, setActivityType] = useState<"Call" | "Meeting" | "Note">("Call");
  const [activityNote, setActivityNote] = useState("");
  const [lostReason, setLostReason] = useState("");

  function submitActivity() {
    if (!lead || !activityNote.trim()) return;
    onLogActivity(lead.id, activityType, activityNote.trim());
    setActivityNote("");
  }

  return (
    <Drawer
      footer={
        lead ? (
          lead.stage !== "Won" ? (
            <Button
              leadingIcon="check"
              onClick={() => onConvertWon(lead)}
              variant="primary"
            >
              Convert Won → Start Onboarding
            </Button>
          ) : (
            <Badge tone="green">{lead.followUp}</Badge>
          )
        ) : null
      }
      onClose={onClose}
      open={lead !== null}
      title={lead ? `${lead.id} · ${lead.company}` : ""}
    >
      {lead ? (
        <div style={{ display: "grid", gap: 14 }}>
          <Card>
            <CardBody style={{ display: "grid", gap: 8, fontSize: 12.5 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong>{lead.contact}</strong>
                <strong>{lead.fee}</strong>
              </div>
              <div>
                {lead.email} · {lead.phone}
              </div>
              <div className="bo-muted" style={{ fontSize: 11.5 }}>
                Source: {lead.source} ({lead.campaign}) · Service: {lead.service}
              </div>
              {lead.duplicateRisk ? (
                <div
                  style={{
                    padding: "8px 10px",
                    borderRadius: "var(--bo-radius-md)",
                    background: "var(--bo-amber-soft)",
                    color: "#a16207",
                    fontSize: 11.5,
                  }}
                >
                  Possible duplicate match detected on phone/email. Review existing
                  Customer records before converting.
                </div>
              ) : null}
            </CardBody>
          </Card>

          <StatusEditor
            key={lead.id}
            label="Pipeline stage"
            value={lead.stage}
            options={["New Lead", "Qualified", "Proposal Sent", "Won", "Lost"] as const}
            onApply={(stage) => onUpdateLead(lead.id, { stage }, "Moved to " + stage)}
          />
          <div>
            <Field label="Assigned Salesperson">
              <Select
                onChange={(e) => {
                  onUpdateLead(
                    lead.id,
                    { owner: e.target.value },
                    `Override salesperson assignment to ${e.target.value}`,
                  );
                }}
                value={lead.owner}
              >
                {owners.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {lead.stage === "Lost" ? (
            <Field label="Lost / Declined Reason (SRS §4.1)">
              <Input
                onChange={(e) => setLostReason(e.target.value)}
                placeholder="e.g. Budget mismatch / delayed formation"
                value={lostReason}
              />
            </Field>
          ) : null}

          <Card>
            <CardBody style={{ display: "grid", gap: 10 }}>
              <strong style={{ fontSize: 13 }}>Log Call, Meeting or Note</strong>
              <div style={{ display: "flex", gap: 6 }}>
                {(["Call", "Meeting", "Note"] as const).map((t) => (
                  <Button
                    key={t}
                    onClick={() => setActivityType(t)}
                    size="sm"
                    variant={activityType === t ? "primary" : "secondary"}
                  >
                    {t}
                  </Button>
                ))}
              </div>
              <Textarea
                onChange={(e) => setActivityNote(e.target.value)}
                placeholder={`Record ${activityType.toLowerCase()} summary & next follow-up...`}
                style={{ minHeight: 68 }}
                value={activityNote}
              />
              <Button
                disabled={!activityNote.trim()}
                onClick={submitActivity}
                size="sm"
                variant="secondary"
              >
                Add to Lead Timeline
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardBody style={{ display: "grid", gap: 8 }}>
              <strong style={{ fontSize: 13 }}>Lead Activity Timeline</strong>
              {timeline.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "var(--bo-radius-md)",
                    border: "1px solid var(--bo-border)",
                    fontSize: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 3,
                    }}
                  >
                    <Badge tone="blue">{ev.type}</Badge>
                    <span className="bo-muted" style={{ fontSize: 10.5 }}>
                      {ev.time}
                    </span>
                  </div>
                  <div>{ev.summary}</div>
                  <div className="bo-muted" style={{ fontSize: 10.5, marginTop: 2 }}>
                    By {ev.actor}
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      ) : null}
    </Drawer>
  );
}
