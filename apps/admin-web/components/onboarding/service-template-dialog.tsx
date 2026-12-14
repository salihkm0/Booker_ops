"use client";

import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  Field,
  Icon,
  Input,
  Select,
} from "@booker-ops/ui";
import { useEffect, useState } from "react";
import type { FirmId } from "../../lib/firm-data";
import type {
  OnboardingServiceBlueprint,
  OnboardingStepTag,
} from "../../lib/onboarding-data";

type EditableStep = { id: string; title: string; tag: OnboardingStepTag };
type EditableDoc = { id: string; documentName: string; mandatory: boolean };

const TAG_ORDER: OnboardingStepTag[] = ["Internal", "Client input", "Mandatory"];

const TAG_DOT: Record<OnboardingStepTag, string> = {
  Internal: "var(--bo-ink-tertiary)",
  "Client input": "var(--bo-amber)",
  Mandatory: "var(--bo-danger)",
};

function toEditableSteps(template: OnboardingServiceBlueprint | null): EditableStep[] {
  if (!template) return [];
  return template.defaultSteps.map((s, idx) => ({
    id: `${template.id}-s-${idx + 1}`,
    title: s.title,
    tag: s.tag,
  }));
}

function toEditableDocs(template: OnboardingServiceBlueprint | null): EditableDoc[] {
  if (!template) return [];
  return template.requiredDocs.map((d, idx) => ({
    id: `${template.id}-d-${idx + 1}`,
    documentName: d.documentName,
    mandatory: d.mandatory,
  }));
}

export function ServiceTemplateDialog({
  open,
  initialMode,
  template,
  firm,
  onClose,
  onSave,
  onDelete,
  onNotify,
}: {
  open: boolean;
  initialMode: "create" | "view" | "edit";
  template: OnboardingServiceBlueprint | null;
  firm: FirmId;
  onClose: () => void;
  onSave: (saved: OnboardingServiceBlueprint, isNew: boolean) => void;
  onDelete?: (templateId: string) => void;
  onNotify: (message: string) => void;
}) {
  const [mode, setMode] = useState<"create" | "view" | "edit">(initialMode);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [name, setName] = useState(template?.name ?? "");
  const [department, setDepartment] = useState(template?.department ?? "Tax");
  const [frequency, setFrequency] = useState(template?.frequency ?? "Monthly");
  const [slaDays, setSlaDays] = useState(String(template?.slaDays ?? 10));
  const [steps, setSteps] = useState<EditableStep[]>(() => toEditableSteps(template));
  const [docs, setDocs] = useState<EditableDoc[]>(() => toEditableDocs(template));

  const [stepTitleInput, setStepTitleInput] = useState("");
  const [stepTagInput, setStepTagInput] = useState<OnboardingStepTag>("Internal");
  const [docInput, setDocInput] = useState("");
  const [docMandatory, setDocMandatory] = useState(true);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  function resetDraftFromTemplate() {
    setName(template?.name ?? "");
    setDepartment(template?.department ?? "Tax");
    setFrequency(template?.frequency ?? "Monthly");
    setSlaDays(String(template?.slaDays ?? 10));
    setSteps(toEditableSteps(template));
    setDocs(toEditableDocs(template));
    setStepTitleInput("");
    setDocInput("");
    setConfirmDelete(false);
  }

  function addStep() {
    if (!stepTitleInput.trim()) return;
    setSteps((prev) => [
      ...prev,
      {
        id: `tpl-s-${Date.now()}-${prev.length}`,
        title: stepTitleInput.trim(),
        tag: stepTagInput,
      },
    ]);
    setStepTitleInput("");
  }

  function addDoc() {
    if (!docInput.trim()) return;
    if (
      docs.some((d) => d.documentName.toLowerCase() === docInput.trim().toLowerCase())
    ) {
      setDocInput("");
      return;
    }
    setDocs((prev) => [
      ...prev,
      {
        id: `tpl-d-${Date.now()}-${prev.length}`,
        documentName: docInput.trim(),
        mandatory: docMandatory,
      },
    ]);
    setDocInput("");
  }

  function handleSave() {
    if (!name.trim()) {
      onNotify("Enter a service template name");
      return;
    }
    const cleanSteps = steps
      .map((s) => ({ title: s.title.trim(), tag: s.tag }))
      .filter((s) => s.title.length > 0);

    if (cleanSteps.length === 0) {
      onNotify("Add at least one onboarding step for this service");
      return;
    }

    const cleanDocs = docs
      .map((d) => ({ documentName: d.documentName.trim(), mandatory: d.mandatory }))
      .filter((d) => d.documentName.length > 0);

    const isNew = mode === "create" || !template;
    const saved: OnboardingServiceBlueprint = {
      id: isNew ? `${firm}-custom-${Date.now()}` : template.id,
      name: name.trim(),
      department,
      frequency,
      slaDays: Math.max(1, Number(slaDays) || 7),
      feeLabel: template?.feeLabel ?? "Custom",
      requiredDocs: cleanDocs,
      defaultSteps: cleanSteps,
    };

    onSave(saved, isNew);
    if (isNew) {
      onClose();
    } else {
      setMode("view");
      setConfirmDelete(false);
    }
  }

  const isEditing = mode === "create" || mode === "edit";
  const dialogTitle =
    mode === "create"
      ? "Add service onboarding template"
      : mode === "edit"
        ? `Edit · ${template?.name ?? name}`
        : (template?.name ?? "Service onboarding template");

  const dialogDescription =
    mode === "create"
      ? "Create a reusable service template with its onboarding steps and required KYC documents."
      : mode === "edit"
        ? "Update service details, edit steps, or adjust mandatory KYC documents."
        : `${department} · ${frequency} · ${slaDays}d SLA`;

  return (
    <Dialog
      description={dialogDescription}
      footer={
        mode === "view" ? (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              width: "100%",
              flexWrap: "wrap",
            }}
          >
            <div>
              {template && onDelete ? (
                confirmDelete ? (
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{ fontSize: 12, color: "var(--bo-danger)", fontWeight: 600 }}
                    >
                      Delete this template?
                    </span>
                    <Button
                      onClick={() => {
                        onDelete(template.id);
                        onClose();
                      }}
                      size="sm"
                      variant="danger"
                    >
                      Confirm delete
                    </Button>
                    <Button
                      onClick={() => setConfirmDelete(false)}
                      size="sm"
                      variant="ghost"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={() => setConfirmDelete(true)}
                    size="sm"
                    variant="ghost"
                    style={{ color: "var(--bo-danger)" }}
                  >
                    Delete
                  </Button>
                )
              ) : null}
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <Button onClick={onClose} variant="secondary">
                Close
              </Button>
              <Button
                onClick={() => {
                  setConfirmDelete(false);
                  setMode("edit");
                }}
                variant="primary"
              >
                Edit
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Button
              onClick={() => {
                if (mode === "edit" && template) {
                  resetDraftFromTemplate();
                  setMode("view");
                } else {
                  onClose();
                }
              }}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              disabled={!name.trim() || steps.length === 0}
              onClick={handleSave}
              variant="primary"
            >
              {mode === "edit" ? "Save changes" : "Save template"}
            </Button>
          </>
        )
      }
      maxWidth={680}
      onClose={onClose}
      open={open}
      title={dialogTitle}
    >
      {isEditing ? (
        <div style={{ display: "grid", gap: 14 }}>
          <Field label="Service Template Name">
            <Input
              onChange={(e) => setName(e.target.value)}
              placeholder={
                firm === "india"
                  ? "e.g. GSTR-9 Annual Reconciliation"
                  : "e.g. VAT Deregistration & Final Close"
              }
              value={name}
            />
          </Field>

          <div className="bo-grid bo-grid-3" style={{ gap: 10 }}>
            <Field label="Department">
              <Select onChange={(e) => setDepartment(e.target.value)} value={department}>
                <option value="Accounting">Accounting</option>
                <option value="Tax">Tax</option>
                <option value="GST & Indirect Tax">GST &amp; Indirect Tax</option>
                <option value="Direct Tax">Direct Tax</option>
                <option value="Audit">Audit</option>
                <option value="Audit & Assurance">Audit &amp; Assurance</option>
                <option value="Payroll">Payroll</option>
                <option value="Advisory">Advisory</option>
              </Select>
            </Field>
            <Field label="Frequency">
              <Select onChange={(e) => setFrequency(e.target.value)} value={frequency}>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
                <option value="One-time">One-time</option>
              </Select>
            </Field>
            <Field label="SLA Days">
              <Input
                min={1}
                onChange={(e) => setSlaDays(e.target.value)}
                type="number"
                value={slaDays}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <span className="bo-label">Service Steps ({steps.length})</span>
            <div className="bo-onb-list-card">
              {steps.length > 0 ? (
                steps.map((s, idx) => (
                  <div
                    key={s.id}
                    className="bo-onb-list-row"
                    style={{ padding: "8px 12px" }}
                  >
                    <span className="bo-muted" style={{ fontSize: 11, fontWeight: 600 }}>
                      {idx + 1}.
                    </span>
                    <Input
                      aria-label={`Step ${idx + 1} title`}
                      onChange={(e) =>
                        setSteps((prev) =>
                          prev.map((item) =>
                            item.id === s.id ? { ...item, title: e.target.value } : item,
                          ),
                        )
                      }
                      style={{ minHeight: 30, fontSize: 12 }}
                      value={s.title}
                    />
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <button
                        className="bo-onb-tag-btn"
                        onClick={() =>
                          setSteps((prev) =>
                            prev.map((item) =>
                              item.id === s.id
                                ? {
                                    ...item,
                                    tag: TAG_ORDER[
                                      (TAG_ORDER.indexOf(item.tag) + 1) % TAG_ORDER.length
                                    ]!,
                                  }
                                : item,
                            ),
                          )
                        }
                        title="Click to cycle gate type"
                        type="button"
                      >
                        <span
                          className="bo-onb-tag-dot"
                          style={{ background: TAG_DOT[s.tag] }}
                        />
                        <span>{s.tag}</span>
                      </button>
                      <button
                        aria-label={`Remove step ${s.title}`}
                        className="bo-onb-icon-action"
                        onClick={() =>
                          setSteps((prev) => prev.filter((item) => item.id !== s.id))
                        }
                        type="button"
                      >
                        <Icon name="x" size={12} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bo-muted" style={{ padding: "12px 14px", fontSize: 12 }}>
                  No steps added yet. Add the onboarding steps for this service below.
                </div>
              )}
              <div className="bo-onb-inline-add">
                <Input
                  onChange={(e) => setStepTitleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addStep();
                    }
                  }}
                  placeholder="Add step title..."
                  style={{ minHeight: 32, flex: 1 }}
                  value={stepTitleInput}
                />
                <Select
                  aria-label="Step gate type"
                  onChange={(e) => setStepTagInput(e.target.value as OnboardingStepTag)}
                  style={{ width: 120, minHeight: 32 }}
                  value={stepTagInput}
                >
                  <option value="Internal">Internal</option>
                  <option value="Client input">Client input</option>
                  <option value="Mandatory">Mandatory</option>
                </Select>
                <Button onClick={addStep} size="sm" variant="secondary">
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <span className="bo-label">Required KYC Documents ({docs.length})</span>
            <div className="bo-onb-list-card">
              {docs.length > 0 ? (
                docs.map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="bo-onb-list-row"
                    style={{ padding: "8px 12px" }}
                  >
                    <button
                      className="bo-onb-tag-btn"
                      onClick={() =>
                        setDocs((prev) =>
                          prev.map((item) =>
                            item.id === doc.id
                              ? { ...item, mandatory: !item.mandatory }
                              : item,
                          ),
                        )
                      }
                      title="Click to toggle Mandatory / Optional"
                      type="button"
                    >
                      <span
                        className="bo-onb-tag-dot"
                        style={{
                          background: doc.mandatory
                            ? "var(--bo-danger)"
                            : "var(--bo-border-strong)",
                        }}
                      />
                      <span>{doc.mandatory ? "Mandatory" : "Optional"}</span>
                    </button>
                    <Input
                      aria-label={`Document ${idx + 1} name`}
                      onChange={(e) =>
                        setDocs((prev) =>
                          prev.map((item) =>
                            item.id === doc.id
                              ? { ...item, documentName: e.target.value }
                              : item,
                          ),
                        )
                      }
                      style={{ minHeight: 30, fontSize: 12 }}
                      value={doc.documentName}
                    />
                    <button
                      aria-label={`Remove ${doc.documentName}`}
                      className="bo-onb-icon-action"
                      onClick={() =>
                        setDocs((prev) => prev.filter((item) => item.id !== doc.id))
                      }
                      type="button"
                    >
                      <Icon name="x" size={12} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="bo-muted" style={{ padding: "12px 14px", fontSize: 12 }}>
                  No KYC documents added yet (optional).
                </div>
              )}
              <div className="bo-onb-inline-add">
                <Input
                  onChange={(e) => setDocInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addDoc();
                    }
                  }}
                  placeholder="Document name..."
                  style={{ minHeight: 32, flex: 1 }}
                  value={docInput}
                />
                <Checkbox
                  checked={docMandatory}
                  label="Mandatory"
                  onChange={setDocMandatory}
                />
                <Button onClick={addDoc} size="sm" variant="secondary">
                  Add
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Badge tone="neutral">{department}</Badge>
            <Badge tone="neutral">{frequency}</Badge>
            <Badge tone="neutral">{slaDays}d SLA</Badge>
            <Badge tone="neutral">{steps.length} steps</Badge>
            <Badge tone="neutral">{docs.length} KYC docs</Badge>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <span className="bo-label">Service Steps ({steps.length})</span>
            <div className="bo-onb-list-card">
              {steps.length > 0 ? (
                steps.map((s, idx) => (
                  <div
                    key={s.id}
                    className="bo-onb-list-row"
                    style={{ padding: "9px 14px" }}
                  >
                    <span
                      className="bo-muted"
                      style={{ fontSize: 11.5, fontWeight: 600 }}
                    >
                      {idx + 1}.
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 500 }}>{s.title}</span>
                    <span className="bo-onb-tag-btn bo-onb-tag-static">
                      <span
                        className="bo-onb-tag-dot"
                        style={{ background: TAG_DOT[s.tag] }}
                      />
                      <span>{s.tag}</span>
                    </span>
                  </div>
                ))
              ) : (
                <div className="bo-muted" style={{ padding: "12px 14px", fontSize: 12 }}>
                  No steps configured on this template.
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <span className="bo-label">Required KYC Documents ({docs.length})</span>
            <div className="bo-onb-list-card">
              {docs.length > 0 ? (
                docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="bo-onb-list-row"
                    style={{ padding: "9px 14px" }}
                  >
                    <span className="bo-onb-tag-btn bo-onb-tag-static">
                      <span
                        className="bo-onb-tag-dot"
                        style={{
                          background: doc.mandatory
                            ? "var(--bo-danger)"
                            : "var(--bo-border-strong)",
                        }}
                      />
                      <span>{doc.mandatory ? "Mandatory" : "Optional"}</span>
                    </span>
                    <span style={{ fontSize: 12.5 }}>{doc.documentName}</span>
                    <span />
                  </div>
                ))
              ) : (
                <div className="bo-muted" style={{ padding: "12px 14px", fontSize: 12 }}>
                  No KYC documents linked to this template.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
