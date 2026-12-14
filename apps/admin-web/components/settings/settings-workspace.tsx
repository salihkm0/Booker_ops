"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Select,
  Switch,
} from "@booker-ops/ui";
import { useState } from "react";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

export function SettingsWorkspace() {
  const { activeFirm, firmConfig, notify } = useAdminWorkspace();
  const [saved, setSaved] = useState(false);

  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [emailEscalations, setEmailEscalations] = useState(true);
  const [expiryReminders, setExpiryReminders] = useState(true);
  const [clientReplyAlerts, setClientReplyAlerts] = useState(true);
  const [virusScanEnabled, setVirusScanEnabled] = useState(true);

  return (
    <main>
      <PageHeader
        actions={
          <>
            {saved ? <Badge tone="green">Saved locally</Badge> : null}
            <Button
              onClick={() => {
                setSaved(true);
                notify("Workspace settings & SLA policies saved");
              }}
              variant="primary"
            >
              Save settings
            </Button>
          </>
        }
        description="Organization defaults, UAE regional formatting, SLA escalation thresholds, notifications and security controls."
        title="Settings"
      />

      <div className="bo-grid bo-grid-2">
        <Card>
          <CardHeader>
            <span className="bo-panel-title">
              Organization &amp; Regional Defaults (SRS §5.1)
            </span>
          </CardHeader>
          <CardBody style={{ display: "grid", gap: 14 }}>
            <Field label="Firm name">
              <Input
                defaultValue={
                  activeFirm === "india"
                    ? "Booker Ops India Chartered & Tax Advisory"
                    : "Booker Ops Accounting & Tax"
                }
              />
            </Field>
            <Field label="Default timezone">
              <Select defaultValue={firmConfig.timezone}>
                <option value="Asia/Dubai">Asia/Dubai (GST UTC+4)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST UTC+5:30)</option>
                <option value="UTC">UTC</option>
              </Select>
            </Field>
            <div className="bo-grid bo-grid-2">
              <Field label="Date format">
                <Select defaultValue="DD/MM/YYYY">
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </Select>
              </Field>
              <Field label="Currency">
                <Select defaultValue={firmConfig.currency}>
                  <option value="AED">AED (UAE Dirham)</option>
                  <option value="INR">INR (Indian Rupee)</option>
                  <option value="USD">USD</option>
                </Select>
              </Field>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <span className="bo-panel-title">SLA &amp; Escalation Policy (SRS §4.5)</span>
          </CardHeader>
          <CardBody style={{ display: "grid", gap: 14 }}>
            <Field
              hint="Hours before Tier 1 escalation notifies the reporting manager."
              label="Overdue escalation delay (hours)"
            >
              <Input defaultValue="12" type="number" />
            </Field>
            <Field
              hint="Days before document expiry triggers automated client reminder."
              label="Document expiry lead time (days)"
            >
              <Input defaultValue="30" type="number" />
            </Field>
            <Field label="Client portal reply SLA (hours)">
              <Input defaultValue="24" type="number" />
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <span className="bo-panel-title">
              Notification Channels &amp; Preferences (SRS §4.5)
            </span>
          </CardHeader>
          <CardBody style={{ display: "grid", gap: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong style={{ fontSize: 12.5 }}>In-app real-time alerts</strong>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  Socket.IO alerts for overdue work &amp; mentions
                </div>
              </div>
              <Switch checked={inAppAlerts} onChange={setInAppAlerts} />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong style={{ fontSize: 12.5 }}>Email escalation digests</strong>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  Send manager/Partner emails on SLA breach
                </div>
              </div>
              <Switch checked={emailEscalations} onChange={setEmailEscalations} />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong style={{ fontSize: 12.5 }}>Automated expiry reminders</strong>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  Notify client &amp; owner 30d before expiry
                </div>
              </div>
              <Switch checked={expiryReminders} onChange={setExpiryReminders} />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong style={{ fontSize: 12.5 }}>
                  Unanswered client request alerts
                </strong>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  Alert supervisor when reply exceeds SLA
                </div>
              </div>
              <Switch checked={clientReplyAlerts} onChange={setClientReplyAlerts} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <span className="bo-panel-title">
              Storage, Uploads &amp; Security (SRS §5.1)
            </span>
            <Badge tone="green">S3 Private Vault</Badge>
          </CardHeader>
          <CardBody style={{ display: "grid", gap: 14 }}>
            <Field label="Max upload file size">
              <Select defaultValue="25MB">
                <option value="10MB">10 MB (PDF, XLSX, JPG/PNG)</option>
                <option value="25MB">25 MB (PDF, XLSX, JPG/PNG)</option>
              </Select>
            </Field>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong style={{ fontSize: 12.5 }}>Pre-storage virus scan gate</strong>
                <div className="bo-muted" style={{ fontSize: 11 }}>
                  Scan PDF, Excel &amp; image uploads before S3 commit
                </div>
              </div>
              <Switch checked={virusScanEnabled} onChange={setVirusScanEnabled} />
            </div>
          </CardBody>
        </Card>
      </div>
    </main>
  );
}
