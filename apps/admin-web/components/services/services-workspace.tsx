"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  Drawer,
  Field,
  Input,
  PageHeader,
  Select,
  Tabs,
} from "@booker-ops/ui";
import { useState } from "react";
import { StatusLabel } from "../shared/record-status";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

type WorkflowStep = {
  title: string;
  role: string;
  durationHours: number;
  requiresApproval: boolean;
};

type ServiceTemplate = {
  id: string;
  name: string;
  department: string;
  frequency: string;
  defaultFee: string;
  version: string;
  published: boolean;
  slaDays: number;
  requiredDocs: string[];
  steps: WorkflowStep[];
};

const INITIAL_SERVICES: ServiceTemplate[] = [
  {
    id: "SRV-01",
    name: "Monthly Bookkeeping & Bank Close",
    department: "Accounting",
    frequency: "Monthly",
    defaultFee: "AED 3,500",
    version: "v2.4",
    published: true,
    slaDays: 7,
    requiredDocs: ["Bank Statements CSV/PDF", "POS Settlement Report"],
    steps: [
      {
        title: "Collect Bank & POS Statements",
        role: "Staff",
        durationHours: 4,
        requiresApproval: false,
      },
      {
        title: "Categorize Ledger Entries",
        role: "Staff",
        durationHours: 8,
        requiresApproval: false,
      },
      {
        title: "Reconcile Control Accounts",
        role: "Accounts Manager",
        durationHours: 4,
        requiresApproval: true,
      },
      {
        title: "Manager Quality Review",
        role: "Partner / Manager",
        durationHours: 2,
        requiresApproval: true,
      },
    ],
  },
  {
    id: "SRV-02",
    name: "UAE VAT Quarterly Return (FTA)",
    department: "Tax",
    frequency: "Quarterly",
    defaultFee: "AED 4,800",
    version: "v3.1",
    published: true,
    slaDays: 12,
    requiredDocs: ["FTA TRN Certificate", "Purchase & Sales Tax Invoices"],
    steps: [
      {
        title: "Verify Tax Invoices & TRN",
        role: "Staff",
        durationHours: 6,
        requiresApproval: false,
      },
      {
        title: "Reconcile Input/Output VAT",
        role: "Accounts Manager",
        durationHours: 4,
        requiresApproval: true,
      },
      {
        title: "Client Sign-Off Request",
        role: "Accounts Manager",
        durationHours: 24,
        requiresApproval: true,
      },
      {
        title: "Submit Return on FTA Portal",
        role: "Partner / Manager",
        durationHours: 2,
        requiresApproval: true,
      },
    ],
  },
  {
    id: "SRV-03",
    name: "Annual Corporate Tax Filing",
    department: "Tax",
    frequency: "Yearly",
    defaultFee: "AED 9,500",
    version: "v1.2",
    published: false,
    slaDays: 21,
    requiredDocs: [],
    steps: [
      {
        title: "Trial Balance Lock",
        role: "Accounts Manager",
        durationHours: 8,
        requiresApproval: false,
      },
      {
        title: "Tax Adjustments & Reliefs",
        role: "",
        durationHours: 12,
        requiresApproval: false,
      },
      {
        title: "Partner Review",
        role: "Partner / Manager",
        durationHours: 4,
        requiresApproval: true,
      },
      {
        title: "FTA Filing & Receipt Archive",
        role: "Partner / Manager",
        durationHours: 2,
        requiresApproval: false,
      },
    ],
  },
];

const INDIA_SERVICES: ServiceTemplate[] = [
  {
    id: "IND-SRV-01",
    name: "Monthly Tally / Zoho Books Close",
    department: "Accounting",
    frequency: "Monthly",
    defaultFee: "INR 42,000",
    version: "v2.2",
    published: true,
    slaDays: 7,
    requiredDocs: ["Bank Statements CSV/PDF", "Purchase & Sales Register"],
    steps: [
      {
        title: "Import HDFC/ICICI Bank Feeds",
        role: "Staff",
        durationHours: 4,
        requiresApproval: false,
      },
      {
        title: "Record TDS 194C / 194J Entries",
        role: "Staff",
        durationHours: 6,
        requiresApproval: false,
      },
      {
        title: "Reconcile Vendor & GL Accounts",
        role: "Accounts Manager",
        durationHours: 4,
        requiresApproval: true,
      },
      {
        title: "CA Partner MIS Review",
        role: "Partner / Manager",
        durationHours: 2,
        requiresApproval: true,
      },
    ],
  },
  {
    id: "IND-SRV-02",
    name: "GSTR-1 & GSTR-3B Monthly Return",
    department: "GST & Indirect Tax",
    frequency: "Monthly",
    defaultFee: "INR 35,000",
    version: "v3.0",
    published: true,
    slaDays: 10,
    requiredDocs: ["GST REG-06 Certificate", "GSTR-2B Download & Invoices"],
    steps: [
      {
        title: "Verify GSTIN Invoices & E-way Bills",
        role: "Staff",
        durationHours: 5,
        requiresApproval: false,
      },
      {
        title: "Reconcile ITC vs GSTR-2B",
        role: "Accounts Manager",
        durationHours: 4,
        requiresApproval: true,
      },
      {
        title: "Client Sign-Off on PMT-06 Challan",
        role: "Accounts Manager",
        durationHours: 16,
        requiresApproval: true,
      },
      {
        title: "Submit Return & Archive ARN",
        role: "Partner / Manager",
        durationHours: 2,
        requiresApproval: true,
      },
    ],
  },
  {
    id: "IND-SRV-03",
    name: "Annual Statutory Tax Audit (3CD / ITR-6)",
    department: "Direct Tax & Audit",
    frequency: "Yearly",
    defaultFee: "INR 1,45,000",
    version: "v1.1",
    published: false,
    slaDays: 21,
    requiredDocs: [],
    steps: [
      {
        title: "Trial Balance & Fixed Asset Lock",
        role: "Accounts Manager",
        durationHours: 8,
        requiresApproval: false,
      },
      {
        title: "Section 43B / 40A Adjustments",
        role: "",
        durationHours: 12,
        requiresApproval: false,
      },
      {
        title: "CA Partner Verification",
        role: "Partner / Manager",
        durationHours: 4,
        requiresApproval: true,
      },
      {
        title: "UDIN Generation & Portal Upload",
        role: "Partner / Manager",
        durationHours: 2,
        requiresApproval: false,
      },
    ],
  },
];

function getValidationWarnings(template: ServiceTemplate): string[] {
  const issues: string[] = [];
  if (template.requiredDocs.length === 0) {
    issues.push("Missing mandatory required client document checklist");
  }
  template.steps.forEach((step, idx) => {
    if (!step.role.trim()) {
      issues.push(`Step ${idx + 1} (${step.title}) has no responsible role assigned`);
    }
  });
  if (!template.steps.some((s) => s.requiresApproval)) {
    issues.push("No approval checkpoint configured before completion");
  }
  return issues;
}

export function ServicesWorkspace({
  title = "Services & workflows",
  description = "Configure reusable service definitions, checklists, SLAs and published template versions.",
}: {
  title?: string;
  description?: string;
}) {
  const { activeFirm, firmConfig, notify } = useAdminWorkspace();
  const [services, setServices] = useState<ServiceTemplate[]>(() =>
    activeFirm === "india" ? INDIA_SERVICES : INITIAL_SERVICES,
  );
  const [tab, setTab] = useState("all");
  const [preview, setPreview] = useState<ServiceTemplate | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [newDept, setNewDept] = useState("Accounting");
  const [newFreq, setNewFreq] = useState("Monthly");
  const [newFee, setNewFee] = useState(
    activeFirm === "india" ? "INR 48,000" : "AED 4,000",
  );
  const [newSla, setNewSla] = useState("10");

  const filtered = services.filter((s) =>
    tab === "all" ? true : tab === "published" ? s.published : !s.published,
  );

  function cloneService(template: ServiceTemplate) {
    const id = `SRV-0${services.length + 1}`;
    const cloned: ServiceTemplate = {
      ...template,
      id,
      name: `${template.name} (Copy)`,
      version: "v1.0",
      published: false,
      steps: template.steps.map((s) => ({ ...s })),
    };
    setServices((prev) => [cloned, ...prev]);
    notify(`Cloned ${template.id} into ${id} Draft`);
  }

  function publishPreview() {
    if (!preview) return;
    const nextVersion = `v${(parseFloat(preview.version.replace("v", "")) + 0.1).toFixed(1)}`;
    const updated: ServiceTemplate = {
      ...preview,
      published: true,
      version: nextVersion,
    };
    setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setPreview(updated);
    notify(`Published ${updated.name} ${nextVersion} (applies to new Work items only)`);
  }

  function fixMissingDraftConfig() {
    if (!preview) return;
    const fixed: ServiceTemplate = {
      ...preview,
      requiredDocs:
        preview.requiredDocs.length > 0
          ? preview.requiredDocs
          : ["Signed Trial Balance PDF", "Trade License"],
      steps: preview.steps.map((s) => ({
        ...s,
        role: s.role.trim() || "Accounts Manager",
      })),
    };
    setServices((prev) => prev.map((s) => (s.id === fixed.id ? fixed : s)));
    setPreview(fixed);
    notify("Auto-populated missing role & document requirements in draft");
  }

  function handleCreate() {
    if (!newName.trim()) return;
    const id = `${activeFirm === "india" ? "IND-" : ""}SRV-0${services.length + 1}`;
    const created: ServiceTemplate = {
      id,
      name: newName.trim(),
      department: newDept,
      frequency: newFreq,
      defaultFee: newFee.trim() || `${firmConfig.currency} 3,000`,
      version: "v1.0",
      published: false,
      slaDays: Math.max(1, Number(newSla) || 7),
      requiredDocs: ["Trade License"],
      steps: [
        {
          title: "Collect Client Inputs",
          role: "Staff",
          durationHours: 4,
          requiresApproval: false,
        },
        {
          title: "Review & Sign-Off",
          role: "Accounts Manager",
          durationHours: 2,
          requiresApproval: true,
        },
      ],
    };
    setServices((prev) => [created, ...prev]);
    setNewName("");
    setCreateOpen(false);
    setPreview(created);
    notify(`Created draft template ${id}`);
  }

  const previewWarnings = preview ? getValidationWarnings(preview) : [];

  return (
    <main>
      <PageHeader
        actions={
          <Button
            leadingIcon="plus"
            onClick={() => setCreateOpen(true)}
            variant="primary"
          >
            New service
          </Button>
        }
        description={description}
        title={title}
      />

      <Card>
        <CardHeader>
          <span className="bo-panel-title">Service &amp; workflow catalog</span>
        </CardHeader>
        <div style={{ padding: "0 16px" }}>
          <Tabs
            items={[
              { label: "All services", value: "all", count: services.length },
              {
                label: "Published",
                value: "published",
                count: services.filter((s) => s.published).length,
              },
              {
                label: "Drafts",
                value: "drafts",
                count: services.filter((s) => !s.published).length,
              },
            ]}
            onChange={setTab}
            value={tab}
          />
        </div>
        <div className="bo-table-wrap">
          <table className="bo-table">
            <thead>
              <tr>
                <th>Service / Workflow</th>
                <th>Frequency</th>
                <th>SLA</th>
                <th>Version</th>
                <th>Default Fee</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div>
                      <strong>{row.name}</strong>
                      <div className="bo-muted" style={{ fontSize: 11, marginTop: 2 }}>
                        {row.id} · {row.department} · {row.steps.length} workflow steps ·{" "}
                        {row.requiredDocs.length} required docs
                      </div>
                    </div>
                  </td>
                  <td>{row.frequency}</td>
                  <td>{row.slaDays} business days</td>
                  <td>
                    <StatusLabel value={row.published ? "Published" : "Draft"} />
                    <div className="bo-muted" style={{ marginLeft: 24, fontSize: 11 }}>
                      {row.version}
                    </div>
                  </td>
                  <td>
                    <strong>{row.defaultFee}</strong>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 6 }}>
                      <Button onClick={() => cloneService(row)} size="sm" variant="ghost">
                        Clone
                      </Button>
                      <Button
                        onClick={() => setPreview(row)}
                        size="sm"
                        variant="secondary"
                      >
                        Preview &amp; publish
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer
        footer={
          preview ? (
            <>
              <Button onClick={() => setPreview(null)} variant="secondary">
                Return to editing
              </Button>
              <Button
                disabled={previewWarnings.length > 0}
                onClick={publishPreview}
                variant="primary"
              >
                {preview.published ? "Publish new version" : "Publish version"}
              </Button>
            </>
          ) : null
        }
        onClose={() => setPreview(null)}
        open={preview !== null}
        title={preview ? `Workflow Preview — ${preview.name}` : ""}
      >
        {preview ? (
          <div style={{ display: "grid", gap: 12 }}>
            <Card>
              <CardBody
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <StatusLabel value={preview.published ? "Published" : "Draft"} /> ·{" "}
                  {preview.version}
                </div>
                <span className="bo-muted" style={{ fontSize: 12 }}>
                  {preview.frequency} · SLA {preview.slaDays} business days ·{" "}
                  {preview.defaultFee}
                </span>
              </CardBody>
            </Card>

            {previewWarnings.length > 0 ? (
              <Card>
                <CardBody
                  style={{ display: "grid", gap: 8, background: "var(--bo-amber-soft)" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 12.5, color: "#a16207" }}>
                      Missing Mandatory Configuration ({previewWarnings.length})
                    </strong>
                    <Button onClick={fixMissingDraftConfig} size="sm" variant="secondary">
                      Auto-fill defaults
                    </Button>
                  </div>
                  {previewWarnings.map((w) => (
                    <div key={w} style={{ fontSize: 12, color: "#a16207" }}>
                      • {w}
                    </div>
                  ))}
                </CardBody>
              </Card>
            ) : (
              <Card>
                <CardBody
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 12 }}>
                    Ready to publish · All mandatory rules configured
                  </span>
                  <Badge tone="green">Validated</Badge>
                </CardBody>
              </Card>
            )}

            <Card>
              <CardBody style={{ display: "grid", gap: 6 }}>
                <strong style={{ fontSize: 12.5 }}>Required Client Documents</strong>
                {preview.requiredDocs.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {preview.requiredDocs.map((doc) => (
                      <Badge key={doc} tone="neutral">
                        {doc}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span className="bo-muted" style={{ fontSize: 12 }}>
                    None linked yet
                  </span>
                )}
              </CardBody>
            </Card>

            {preview.steps.map((step, i) => (
              <Card key={`${step.title}-${i}`}>
                <CardBody
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge tone="neutral">Step {i + 1}</Badge>
                      <strong style={{ fontSize: 13 }}>{step.title}</strong>
                    </div>
                    <div className="bo-muted" style={{ fontSize: 11, marginTop: 4 }}>
                      Role: {step.role || "Missing role"} · Duration: {step.durationHours}
                      h
                    </div>
                  </div>
                  {step.requiresApproval ? (
                    <Badge tone="amber">Approval gate</Badge>
                  ) : null}
                </CardBody>
              </Card>
            ))}
          </div>
        ) : null}
      </Drawer>

      <Dialog
        description="Define a new reusable service template with recurring frequency, fee and SLA."
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button disabled={!newName.trim()} onClick={handleCreate} variant="primary">
              Create &amp; preview
            </Button>
          </>
        }
        onClose={() => setCreateOpen(false)}
        open={createOpen}
        title="New Service Template"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Service name">
            <Input
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Quarterly Excise Tax Filing"
              value={newName}
            />
          </Field>
          <div className="bo-grid bo-grid-2">
            <Field label="Department">
              <Select onChange={(e) => setNewDept(e.target.value)} value={newDept}>
                <option value="Accounting">Accounting</option>
                <option value="Tax">Tax</option>
                <option value="Audit">Audit</option>
                <option value="Payroll">Payroll</option>
              </Select>
            </Field>
            <Field label="Frequency">
              <Select onChange={(e) => setNewFreq(e.target.value)} value={newFreq}>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Half-yearly">Half-yearly</option>
                <option value="Yearly">Yearly</option>
                <option value="One-off">One-off</option>
              </Select>
            </Field>
          </div>
          <div className="bo-grid bo-grid-2">
            <Field label={`Default fee (${firmConfig.currency})`}>
              <Input onChange={(e) => setNewFee(e.target.value)} value={newFee} />
            </Field>
            <Field label="SLA turnaround (business days)">
              <Input
                onChange={(e) => setNewSla(e.target.value)}
                type="number"
                value={newSla}
              />
            </Field>
          </div>
        </div>
      </Dialog>
    </main>
  );
}
