"use client";

import {
  Badge,
  Button,
  Checkbox,
  Field,
  Icon,
  Input,
  Progress,
  Select,
  useModalScrollLock,
} from "@booker-ops/ui";
import { useEffect, useMemo, useState } from "react";
import type { OperationalRow } from "../../lib/admin-data";
import {
  computeRecordProgress,
  deriveDocsForServices,
  deriveRecordStatus,
  getServiceBlueprints,
  instantiateServiceOnboarding,
  type OnboardingClientRecord,
  type OnboardingDocItem,
  type OnboardingServiceBlueprint,
  type OnboardingStepStatus,
  type OnboardingStepTag,
  type ServiceOnboardingStep,
} from "../../lib/onboarding-data";
import { DraftStatus } from "../shared/record-status";
import type { FirmId } from "../../lib/firm-data";

const WIZARD_STEPS = [
  { id: 1, label: "Client & services" },
  { id: 2, label: "Service steps" },
  { id: 3, label: "Docs & KYC" },
  { id: 4, label: "Handover" },
] as const;

const STEP_STATES: OnboardingStepStatus[] = ["Pending", "Active", "Blocked", "Done"];

const STEP_TAG_DOT: Record<OnboardingStepTag, string> = {
  Internal: "var(--bo-ink-tertiary)",
  "Client input": "var(--bo-amber)",
  Mandatory: "var(--bo-danger)",
};

const DOC_STATUS_ORDER: OnboardingDocItem["status"][] = [
  "Pending",
  "Received",
  "Verified",
  "Rejected",
];

function summarizeTitle(text: string, maxLength = 34): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function OnboardingWizardModal({
  open,
  mode,
  initialStep = 2,
  initialServiceId,
  initialRecord,
  firm,
  clients,
  templates,
  owners,
  onClose,
  onSaveRecord,
  onNotify,
}: {
  open: boolean;
  mode: "create" | "edit";
  initialStep?: 1 | 2 | 3 | 4;
  initialServiceId?: string;
  initialRecord: OnboardingClientRecord | null;
  firm: FirmId;
  clients: OperationalRow[];
  templates?: OnboardingServiceBlueprint[];
  owners: string[];
  onClose: () => void;
  onSaveRecord: (record: OnboardingClientRecord, finalize?: boolean) => void;
  onNotify: (message: string) => void;
}) {
  const serviceTemplates = useMemo(
    () => templates ?? getServiceBlueprints(firm),
    [firm, templates],
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialStep);
  const [draft, setDraft] = useState<OnboardingClientRecord | null>(initialRecord);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId ??
      ((initialRecord?.services.length ?? 0) > 1
        ? "all"
        : (initialRecord?.services[0]?.serviceId ?? "all")),
  );
  const [addingStep, setAddingStep] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState("");
  const [newStepTag, setNewStepTag] = useState<OnboardingStepTag>("Internal");
  const [newStepServiceId, setNewStepServiceId] = useState<string>(
    initialServiceId ?? initialRecord?.services[0]?.serviceId ?? "",
  );
  const [addingDoc, setAddingDoc] = useState(false);
  const [newDocName, setNewDocName] = useState("");
  const [newDocMandatory, setNewDocMandatory] = useState(true);

  const clientOptions = useMemo(() => {
    const activeId = draft?.customerId;
    if (!activeId) return clients;
    if (clients.some((c) => c.id === activeId)) return clients;
    return [
      {
        id: activeId,
        title: draft.clientName || activeId,
        subtitle: "Registered client",
        owner: draft.owner,
        category: "",
        date: "",
        status: "Active",
        tone: "blue" as const,
        amountOrMetric: "",
      },
      ...clients,
    ];
  }, [clients, draft]);

  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || !draft) return null;

  const currentRecord = draft;
  const progress = computeRecordProgress(currentRecord);

  const activeService =
    selectedServiceId === "all"
      ? null
      : (currentRecord.services.find((s) => s.serviceId === selectedServiceId) ??
        currentRecord.services[0] ??
        null);

  const visibleStepsWithService: Array<{
    serviceId: string;
    serviceName: string;
    step: ServiceOnboardingStep;
  }> = activeService
    ? activeService.steps.map((s) => ({
        serviceId: activeService.serviceId,
        serviceName: activeService.serviceName,
        step: s,
      }))
    : currentRecord.services.flatMap((srv) =>
        srv.steps.map((s) => ({
          serviceId: srv.serviceId,
          serviceName: srv.serviceName,
          step: s,
        })),
      );

  const scopedDone = visibleStepsWithService.filter(
    (x) => x.step.status === "Done",
  ).length;
  const scopedTotal = visibleStepsWithService.length;
  const scopedPct = scopedTotal > 0 ? Math.round((scopedDone / scopedTotal) * 100) : 0;
  const scopedBlocked = visibleStepsWithService.filter(
    (x) => x.step.status === "Blocked",
  ).length;
  const scopedWaitingClient = visibleStepsWithService.filter(
    (x) => x.step.status !== "Done" && x.step.tag === "Client input",
  );
  const scopedSlaDays = activeService
    ? activeService.slaDays
    : Math.max(0, ...currentRecord.services.map((s) => s.slaDays));

  function commitDraft(next: OnboardingClientRecord) {
    const normalized: OnboardingClientRecord = {
      ...next,
      status: next.status === "Completed" ? "Completed" : deriveRecordStatus(next),
    };
    setDraft(normalized);
    if (mode === "edit") {
      onSaveRecord(normalized, false);
    }
  }

  function toggleBlueprintSelection(bp: OnboardingServiceBlueprint) {
    const exists = currentRecord.services.some((s) => s.serviceId === bp.id);
    if (exists && currentRecord.services.length === 1) {
      onNotify("Select at least one service to onboard");
      return;
    }
    const nextServices = exists
      ? currentRecord.services.filter((s) => s.serviceId !== bp.id)
      : [
          ...currentRecord.services,
          instantiateServiceOnboarding(bp, currentRecord.id.toLowerCase(), 0),
        ];

    const activeBps = serviceTemplates.filter((b) =>
      nextServices.some((s) => s.serviceId === b.id),
    );
    const existingDocMap = new Map(currentRecord.docs.map((d) => [d.documentName, d]));
    const derivedDocs = deriveDocsForServices(
      activeBps,
      currentRecord.id.toLowerCase(),
    ).map((d) => existingDocMap.get(d.documentName) ?? d);

    if (exists && selectedServiceId === bp.id && nextServices[0]) {
      setSelectedServiceId(nextServices.length > 1 ? "all" : nextServices[0].serviceId);
    }

    commitDraft({
      ...currentRecord,
      services: nextServices,
      docs: derivedDocs.length > 0 ? derivedDocs : currentRecord.docs,
    });
  }

  function setStepStatus(
    serviceId: string,
    stepId: string,
    status: OnboardingStepStatus,
  ) {
    const services = currentRecord.services.map((service) =>
      service.serviceId === serviceId
        ? {
            ...service,
            steps: service.steps.map((item) =>
              item.id === stepId ? { ...item, status } : item,
            ),
          }
        : service,
    );
    commitDraft({ ...currentRecord, services });
  }

  function cycleStepTag(serviceId: string, stepId: string) {
    const order: OnboardingStepTag[] = ["Internal", "Client input", "Mandatory"];
    const nextServices = currentRecord.services.map((srv) => {
      if (srv.serviceId !== serviceId) return srv;
      return {
        ...srv,
        steps: srv.steps.map((item) => {
          if (item.id !== stepId) return item;
          const nextTag = order[(order.indexOf(item.tag) + 1) % order.length]!;
          return { ...item, tag: nextTag };
        }),
      };
    });
    commitDraft({ ...currentRecord, services: nextServices });
  }

  function removeStep(serviceId: string, stepId: string) {
    const nextServices = currentRecord.services.map((srv) => {
      if (srv.serviceId !== serviceId) return srv;
      if (srv.steps.length <= 1) {
        onNotify("A service requires at least one onboarding step");
        return srv;
      }
      return {
        ...srv,
        steps: srv.steps.filter((item) => item.id !== stepId),
      };
    });
    commitDraft({ ...currentRecord, services: nextServices });
  }

  function handleAddStep() {
    if (!newStepTitle.trim()) return;
    const targetService =
      activeService ??
      currentRecord.services.find((s) => s.serviceId === newStepServiceId) ??
      currentRecord.services[0];
    if (!targetService) return;

    const createdStep: ServiceOnboardingStep = {
      id: `${targetService.serviceId}-custom-${Date.now()}`,
      title: newStepTitle.trim(),
      status: "Pending",
      tag: newStepTag,
      custom: true,
    };
    const nextServices = currentRecord.services.map((srv) =>
      srv.serviceId === targetService.serviceId
        ? { ...srv, steps: [...srv.steps, createdStep] }
        : srv,
    );
    commitDraft({ ...currentRecord, services: nextServices });
    setNewStepTitle("");
    setAddingStep(false);
    onNotify(`Added step to ${targetService.serviceName}`);
  }

  function setDocStatus(docId: string, status: OnboardingDocItem["status"]) {
    const docs = currentRecord.docs.map((doc) =>
      doc.id === docId ? { ...doc, status } : doc,
    );
    commitDraft({ ...currentRecord, docs });
  }

  function handleAddDoc() {
    if (!newDocName.trim()) return;
    const nextDoc: OnboardingDocItem = {
      id: `${currentRecord.id.toLowerCase()}-doc-${Date.now()}`,
      documentName: newDocName.trim(),
      mandatory: newDocMandatory,
      status: "Pending",
    };
    commitDraft({ ...currentRecord, docs: [...currentRecord.docs, nextDoc] });
    setNewDocName("");
    setAddingDoc(false);
    onNotify(`Requested document: ${nextDoc.documentName}`);
  }

  function handleFooterPrimary() {
    if (step === 1) {
      if (!currentRecord.customerId || !currentRecord.clientName.trim()) {
        onNotify("Select a registered client (Name · ID) from the dropdown to continue");
        return;
      }
      setSelectedServiceId(
        currentRecord.services.length > 1
          ? "all"
          : (currentRecord.services[0]?.serviceId ?? "all"),
      );
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
      return;
    }
    if (step === 3) {
      setStep(4);
      return;
    }
    const allComplete = progress.pct === 100 && progress.mandatoryPendingDocs === 0;
    const finalized: OnboardingClientRecord = {
      ...currentRecord,
      status: allComplete ? "Completed" : deriveRecordStatus(currentRecord),
    };
    onSaveRecord(finalized, true);
    onClose();
  }

  const nextButtonLabel =
    step === 1
      ? "Next: Service steps"
      : step === 2
        ? "Next: Docs & KYC"
        : step === 3
          ? "Next: Handover"
          : mode === "create"
            ? "Launch onboarding"
            : progress.pct === 100 && progress.mandatoryPendingDocs === 0
              ? "Complete handover"
              : "Save & notify team";

  const headerContextName =
    activeService?.serviceName ??
    (currentRecord.services.length > 1
      ? `${currentRecord.services.length} services`
      : (currentRecord.services[0]?.serviceName ?? "Service setup"));

  return (
    <div
      className="bo-onb-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="bo-onb-modal-title"
        aria-modal="true"
        className="bo-onb-modal"
        role="dialog"
      >
        <header className="bo-onb-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
            <h2
              id="bo-onb-modal-title"
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 600,
                color: "var(--bo-ink)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {mode === "create"
                ? currentRecord.clientName || "New onboarding"
                : currentRecord.clientName || currentRecord.id}
              <span style={{ color: "var(--bo-ink-tertiary)", fontWeight: 500 }}>
                {" "}
                · {headerContextName}
              </span>
            </h2>
          </div>
          <Button
            aria-label="Close onboarding wizard"
            iconOnly
            leadingIcon="x"
            onClick={onClose}
            size="sm"
            variant="ghost"
          />
        </header>

        <div className="bo-onb-stepper-wrap">
          <div className="bo-onb-stepper" role="tablist" aria-label="Onboarding stages">
            {WIZARD_STEPS.map((item, idx) => {
              const isCompleted =
                item.id < step || (mode === "edit" && item.id === 1 && step !== 1);
              const isCurrent = item.id === step;
              return (
                <div key={item.id} className="bo-onb-step-item">
                  <button
                    className={`bo-onb-step-btn ${
                      isCurrent ? "is-active" : isCompleted ? "is-done" : ""
                    }`}
                    onClick={() => {
                      if (
                        item.id > 1 &&
                        (!currentRecord.customerId || !currentRecord.clientName.trim())
                      ) {
                        onNotify(
                          "Select a client from the dropdown before reviewing steps",
                        );
                        return;
                      }
                      if (step === 1 && item.id === 2) {
                        setSelectedServiceId(
                          currentRecord.services.length > 1
                            ? "all"
                            : (currentRecord.services[0]?.serviceId ?? "all"),
                        );
                      }
                      setStep(item.id);
                    }}
                    role="tab"
                    aria-selected={isCurrent}
                    type="button"
                  >
                    <span
                      className={`bo-onb-step-circle ${
                        isCurrent ? "is-active" : isCompleted ? "is-done" : ""
                      }`}
                    >
                      {isCompleted ? <Icon name="check" size={11} /> : item.id}
                    </span>
                    <span className="bo-onb-step-label">{item.label}</span>
                  </button>
                  {idx < WIZARD_STEPS.length - 1 ? (
                    <span className="bo-onb-step-line" aria-hidden="true" />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bo-onb-modal-body">
          {step === 1 ? (
            <>
              <div className="bo-onb-intro">
                <h3>Select client &amp; subscribed services</h3>
                <p>
                  Choose an existing client added from the Client Portal / Clients
                  directory, then select services to draft their onboarding steps.
                </p>
              </div>

              <div className="bo-onb-split">
                <div style={{ display: "grid", gap: 14 }}>
                  <div
                    className="bo-onb-list-card"
                    style={{ padding: 14, display: "grid", gap: 12 }}
                  >
                    <div className="bo-grid bo-grid-2">
                      <Field label="Client (Name · ID)">
                        <Select
                          aria-label="Select client name and ID"
                          style={{ paddingRight: 30, textOverflow: "ellipsis" }}
                          onChange={(e) => {
                            const selected = clientOptions.find(
                              (c) => c.id === e.target.value,
                            );
                            if (!selected) {
                              commitDraft({
                                ...currentRecord,
                                customerId: "",
                                clientName: "",
                              });
                              return;
                            }
                            commitDraft({
                              ...currentRecord,
                              customerId: selected.id,
                              clientName: selected.title,
                              owner: owners.includes(selected.owner)
                                ? selected.owner
                                : currentRecord.owner,
                            });
                          }}
                          value={currentRecord.customerId}
                        >
                          <option value="">Select client (Name · ID)...</option>
                          {clientOptions.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title} · {c.id}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Permanent Customer ID">
                        <Input
                          placeholder="Auto-filled on selection"
                          readOnly
                          style={{
                            background: "var(--bo-panel)",
                            color: "var(--bo-ink-secondary)",
                          }}
                          value={currentRecord.customerId}
                        />
                      </Field>
                    </div>
                    <div className="bo-grid bo-grid-2">
                      <Field label="Assigned Onboarding Owner">
                        <Select
                          onChange={(e) =>
                            commitDraft({ ...currentRecord, owner: e.target.value })
                          }
                          value={currentRecord.owner}
                        >
                          {owners.map((owner) => (
                            <option key={owner} value={owner}>
                              {owner}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Target Go-Live Date">
                        <Input
                          onChange={(e) =>
                            commitDraft({
                              ...currentRecord,
                              targetGoLive: e.target.value,
                            })
                          }
                          type="date"
                          value={currentRecord.targetGoLive}
                        />
                      </Field>
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <span className="bo-label">
                        Subscribed Services ({currentRecord.services.length})
                      </span>
                      <span className="bo-muted" style={{ fontSize: 11 }}>
                        Each service includes its own step sequence
                      </span>
                    </div>
                    <div className="bo-onb-list-card">
                      {serviceTemplates.map((bp) => {
                        const checked = currentRecord.services.some(
                          (s) => s.serviceId === bp.id,
                        );
                        return (
                          <div
                            key={bp.id}
                            className="bo-onb-list-row"
                            onClick={() => toggleBlueprintSelection(bp)}
                            style={{ cursor: "pointer" }}
                          >
                            <Checkbox
                              ariaLabel={`Include ${bp.name}`}
                              checked={checked}
                              onChange={() => toggleBlueprintSelection(bp)}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                                {bp.name}
                              </div>
                              <div className="bo-muted" style={{ fontSize: 11 }}>
                                {bp.department} · {bp.defaultSteps.length} steps ·{" "}
                                {bp.slaDays}d SLA
                              </div>
                            </div>
                            <Badge tone="neutral">{bp.frequency}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <aside className="bo-onb-summary-card">
                  <div className="bo-onb-summary-title">
                    <span>Template preview</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>{currentRecord.services.length}</strong>
                    <span>services subscribed</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>{progress.totalSteps}</strong>
                    <span>total steps to complete</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>{progress.totalDocs}</strong>
                    <span>KYC &amp; statutory docs linked</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>{scopedSlaDays}d</strong>
                    <span>estimated onboarding cycle</span>
                  </div>
                </aside>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="bo-onb-intro">
                <h3>
                  {activeService
                    ? `Booker Ops drafted ${activeService.steps.length} steps for ${activeService.serviceName}`
                    : `${progress.totalSteps} onboarding steps across ${currentRecord.services.length} services`}
                </h3>
                <p>Set the status of each step or add service-specific steps below.</p>
              </div>

              <div
                className="bo-onb-service-pills"
                role="tablist"
                aria-label="Filter by subscribed service"
              >
                {currentRecord.services.length > 1 ? (
                  <button
                    aria-selected={selectedServiceId === "all"}
                    className={`bo-onb-service-pill ${selectedServiceId === "all" ? "is-active" : ""}`}
                    onClick={() => setSelectedServiceId("all")}
                    role="tab"
                    type="button"
                  >
                    <span>All services</span>
                    <span className="bo-onb-service-count">
                      {progress.doneSteps}/{progress.totalSteps}
                    </span>
                  </button>
                ) : null}
                {currentRecord.services.map((srv) => {
                  const done = srv.steps.filter((s) => s.status === "Done").length;
                  const blocked = srv.steps.filter((s) => s.status === "Blocked").length;
                  const isActive = activeService?.serviceId === srv.serviceId;
                  const complete = done === srv.steps.length && srv.steps.length > 0;
                  return (
                    <button
                      key={srv.serviceId}
                      aria-selected={isActive}
                      className={`bo-onb-service-pill ${isActive ? "is-active" : ""}`}
                      onClick={() => setSelectedServiceId(srv.serviceId)}
                      role="tab"
                      type="button"
                    >
                      <span
                        className="bo-onb-service-dot"
                        style={{
                          background: complete
                            ? "var(--bo-green)"
                            : blocked > 0
                              ? "var(--bo-danger)"
                              : "var(--bo-blue)",
                        }}
                      />
                      <span>{srv.serviceName}</span>
                      <span className="bo-onb-service-count">
                        {done}/{srv.steps.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="bo-onb-split">
                <div className="bo-onb-list-card">
                  {(activeService ? [activeService] : currentRecord.services).map(
                    (srv) => {
                      const srvDone = srv.steps.filter((s) => s.status === "Done").length;
                      return (
                        <div key={srv.serviceId}>
                          {!activeService && currentRecord.services.length > 1 ? (
                            <div className="bo-onb-service-group-header">
                              <span>{srv.serviceName}</span>
                              <span className="bo-muted">
                                {srvDone}/{srv.steps.length} done
                              </span>
                            </div>
                          ) : null}
                          {srv.steps.map((item) => {
                            return (
                              <div key={item.id} className="bo-onb-list-row">
                                <DraftStatus
                                  value={item.status}
                                  options={STEP_STATES}
                                  label={"Step status for " + item.title}
                                  onChange={(status) =>
                                    setStepStatus(srv.serviceId, item.id, status)
                                  }
                                />
                                <div
                                  style={{
                                    minWidth: 0,
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color:
                                      item.status === "Done"
                                        ? "var(--bo-ink-secondary)"
                                        : "var(--bo-ink)",
                                  }}
                                >
                                  {item.title}
                                </div>
                                <div className="bo-onb-row-end">
                                  <div className="bo-onb-row-actions">
                                    <button
                                      aria-label={`Remove step ${item.title}`}
                                      className="bo-onb-icon-action"
                                      onClick={() => removeStep(srv.serviceId, item.id)}
                                      title="Remove step"
                                      type="button"
                                    >
                                      <Icon name="x" size={12} />
                                    </button>
                                  </div>
                                  <button
                                    className="bo-onb-tag-btn"
                                    onClick={() => cycleStepTag(srv.serviceId, item.id)}
                                    title="Click to switch step type"
                                    type="button"
                                  >
                                    <span
                                      className="bo-onb-tag-dot"
                                      style={{ background: STEP_TAG_DOT[item.tag] }}
                                    />
                                    <span>{item.tag}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    },
                  )}

                  {addingStep ? (
                    <div className="bo-onb-inline-add">
                      {!activeService && currentRecord.services.length > 1 ? (
                        <Select
                          aria-label="Target service for step"
                          onChange={(e) => setNewStepServiceId(e.target.value)}
                          style={{ width: 190, minHeight: 32 }}
                          value={
                            currentRecord.services.some(
                              (s) => s.serviceId === newStepServiceId,
                            )
                              ? newStepServiceId
                              : (currentRecord.services[0]?.serviceId ?? "")
                          }
                        >
                          {currentRecord.services.map((s) => (
                            <option key={s.serviceId} value={s.serviceId}>
                              {s.serviceName}
                            </option>
                          ))}
                        </Select>
                      ) : null}
                      <Input
                        autoFocus
                        onChange={(e) => setNewStepTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddStep();
                          if (e.key === "Escape") setAddingStep(false);
                        }}
                        placeholder={`Add step for ${activeService?.serviceName ?? "selected service"}...`}
                        style={{ minHeight: 32, flex: 1, minWidth: 160 }}
                        value={newStepTitle}
                      />
                      <Select
                        aria-label="New step gate type"
                        onChange={(e) =>
                          setNewStepTag(e.target.value as OnboardingStepTag)
                        }
                        style={{ width: 126, minHeight: 32 }}
                        value={newStepTag}
                      >
                        <option value="Internal">Internal</option>
                        <option value="Client input">Client input</option>
                        <option value="Mandatory">Mandatory</option>
                      </Select>
                      <Button onClick={handleAddStep} size="sm" variant="primary">
                        Add
                      </Button>
                      <Button
                        onClick={() => setAddingStep(false)}
                        size="sm"
                        variant="ghost"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : null}

                  <div className="bo-onb-list-footer">
                    <span className="bo-muted" style={{ fontSize: 12 }}>
                      Showing all {scopedTotal} steps ({scopedDone} verified)
                    </span>
                    <button
                      className="bo-onb-text-btn"
                      onClick={() => {
                        setNewStepServiceId(
                          activeService?.serviceId ??
                            currentRecord.services[0]?.serviceId ??
                            "",
                        );
                        setAddingStep(true);
                      }}
                      type="button"
                    >
                      + Add step
                    </button>
                  </div>
                </div>

                <aside className="bo-onb-summary-card">
                  <div className="bo-onb-summary-title">
                    <span>
                      {activeService ? "Service readiness" : "Overall readiness"}
                    </span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>
                      {scopedDone} / {scopedTotal}
                    </strong>
                    <span>steps completed ({scopedPct}%)</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>{scopedSlaDays} days</strong>
                    <span>target SLA · Owner: {currentRecord.owner}</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong
                      style={{
                        color:
                          scopedWaitingClient.length > 0
                            ? "var(--bo-amber)"
                            : "var(--bo-ink)",
                      }}
                    >
                      {scopedWaitingClient.length}
                    </strong>
                    <span>
                      {scopedWaitingClient.length > 0
                        ? `waiting on client: ${summarizeTitle(scopedWaitingClient[0]!.step.title, 28)}`
                        : "no client inputs pending"}
                    </span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong
                      style={{
                        color: scopedBlocked > 0 ? "var(--bo-danger)" : "var(--bo-ink)",
                      }}
                    >
                      {scopedBlocked}
                    </strong>
                    <span>
                      {scopedBlocked === 0
                        ? "mandatory blockers open"
                        : "blocked items to resolve"}
                    </span>
                  </div>
                </aside>
              </div>

              <label className="bo-onb-callout">
                <Checkbox
                  ariaLabel="Hold recurring work tickets until service onboarding is 100% verified"
                  checked={currentRecord.holdWorkTickets}
                  onChange={(checked) =>
                    commitDraft({ ...currentRecord, holdWorkTickets: checked })
                  }
                />
                <div>
                  <div
                    style={{ fontSize: 12.5, fontWeight: 600, color: "var(--bo-ink)" }}
                  >
                    Hold recurring work tickets until service onboarding is 100% verified
                  </div>
                  <div className="bo-muted" style={{ fontSize: 11.5, marginTop: 2 }}>
                    Booker Ops prepares checklists for all {currentRecord.services.length}{" "}
                    services, then activates live Work Numbers once steps pass review.
                  </div>
                </div>
              </label>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <div className="bo-onb-intro">
                <h3>Verify mandatory KYC &amp; service documents</h3>
                <p>
                  Documents required for{" "}
                  {currentRecord.services.map((s) => s.serviceName).join(", ")}. Choose a
                  verification status for each document.
                </p>
              </div>

              <div className="bo-onb-split">
                <div className="bo-onb-list-card">
                  {currentRecord.docs.map((doc) => {
                    return (
                      <div key={doc.id} className="bo-onb-list-row">
                        <DraftStatus
                          value={doc.status}
                          options={DOC_STATUS_ORDER}
                          label={"Verification status for " + doc.documentName}
                          onChange={(status) => setDocStatus(doc.id, status)}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 500 }}>
                            {doc.documentName}
                          </div>
                          {doc.expiryDate ? (
                            <div
                              className="bo-muted"
                              style={{ fontSize: 10.5, marginTop: 2 }}
                            >
                              Expiry: {doc.expiryDate}
                            </div>
                          ) : null}
                        </div>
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
                      </div>
                    );
                  })}

                  {addingDoc ? (
                    <div className="bo-onb-inline-add">
                      <Input
                        autoFocus
                        onChange={(e) => setNewDocName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddDoc();
                          if (e.key === "Escape") setAddingDoc(false);
                        }}
                        placeholder="Request additional client document..."
                        style={{ minHeight: 32, flex: 1 }}
                        value={newDocName}
                      />
                      <Checkbox
                        checked={newDocMandatory}
                        label="Mandatory"
                        onChange={setNewDocMandatory}
                      />
                      <Button onClick={handleAddDoc} size="sm" variant="primary">
                        Add
                      </Button>
                      <Button
                        onClick={() => setAddingDoc(false)}
                        size="sm"
                        variant="ghost"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : null}

                  <div className="bo-onb-list-footer">
                    <span className="bo-muted" style={{ fontSize: 12 }}>
                      {progress.verifiedDocs} of {progress.totalDocs} documents verified
                    </span>
                    <button
                      className="bo-onb-text-btn"
                      onClick={() => setAddingDoc(true)}
                      type="button"
                    >
                      + Request document
                    </button>
                  </div>
                </div>

                <aside className="bo-onb-summary-card">
                  <div className="bo-onb-summary-title">
                    <span>KYC compliance</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>
                      {progress.verifiedDocs} / {progress.totalDocs}
                    </strong>
                    <span>documents verified</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong
                      style={{
                        color:
                          progress.mandatoryPendingDocs > 0
                            ? "var(--bo-amber)"
                            : "var(--bo-ink)",
                      }}
                    >
                      {progress.mandatoryPendingDocs}
                    </strong>
                    <span>mandatory docs pending</span>
                  </div>
                  <Button
                    onClick={() => {
                      const nextDocs = currentRecord.docs.map((d) => ({
                        ...d,
                        status: "Verified" as const,
                      }));
                      commitDraft({ ...currentRecord, docs: nextDocs });
                      onNotify(`Verified all documents for ${currentRecord.clientName}`);
                    }}
                    size="sm"
                    style={{ width: "100%", marginTop: 4 }}
                    variant="secondary"
                  >
                    Verify all documents
                  </Button>
                  <Button
                    onClick={() =>
                      onNotify(
                        `Sent KYC upload reminder for ${currentRecord.clientName} (${currentRecord.customerId})`,
                      )
                    }
                    size="sm"
                    style={{ width: "100%" }}
                    variant="ghost"
                  >
                    Send client reminder
                  </Button>
                </aside>
              </div>
            </>
          ) : null}

          {step === 4 ? (
            <>
              <div className="bo-onb-intro">
                <h3>Review service progress &amp; confirm handover</h3>
                <p>
                  Inspect per-service step readiness and assign the Accounts Manager &amp;
                  Partner Reviewer before activation.
                </p>
              </div>

              <div className="bo-onb-split">
                <div style={{ display: "grid", gap: 12 }}>
                  <div className="bo-onb-list-card">
                    {currentRecord.services.map((srv) => {
                      const done = srv.steps.filter((s) => s.status === "Done").length;
                      const pct = srv.steps.length
                        ? Math.round((done / srv.steps.length) * 100)
                        : 0;
                      return (
                        <div
                          key={srv.serviceId}
                          style={{
                            padding: "12px 14px",
                            borderBottom: "1px solid var(--bo-border)",
                            display: "grid",
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
                            <div>
                              <strong style={{ fontSize: 13 }}>{srv.serviceName}</strong>
                              <div className="bo-muted" style={{ fontSize: 11 }}>
                                {srv.department} · {done} of {srv.steps.length} steps
                                complete
                              </div>
                            </div>
                            <Badge tone={pct === 100 ? "green" : "neutral"}>{pct}%</Badge>
                          </div>
                          <Progress tone={pct === 100 ? "green" : "blue"} value={pct} />
                        </div>
                      );
                    })}
                  </div>

                  <div
                    className="bo-onb-list-card"
                    style={{ padding: 14, display: "grid", gap: 12 }}
                  >
                    <div className="bo-grid bo-grid-2">
                      <Field label="Onboarding / Accounts Owner">
                        <Select
                          onChange={(e) =>
                            commitDraft({ ...currentRecord, owner: e.target.value })
                          }
                          value={currentRecord.owner}
                        >
                          {owners.map((owner) => (
                            <option key={owner} value={owner}>
                              {owner}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Partner / Manager Reviewer">
                        <Select
                          onChange={(e) =>
                            commitDraft({ ...currentRecord, reviewer: e.target.value })
                          }
                          value={currentRecord.reviewer}
                        >
                          {owners.map((owner) => (
                            <option key={owner} value={owner}>
                              {owner}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    </div>
                  </div>
                </div>

                <aside className="bo-onb-summary-card">
                  <div className="bo-onb-summary-title">
                    <span>Handover summary</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>{progress.pct}%</strong>
                    <span>
                      overall service steps ({progress.doneSteps}/{progress.totalSteps})
                    </span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong>
                      {
                        currentRecord.services.filter(
                          (s) =>
                            s.steps.length > 0 &&
                            s.steps.every((st) => st.status === "Done"),
                        ).length
                      }{" "}
                      / {currentRecord.services.length}
                    </strong>
                    <span>services 100% ready</span>
                  </div>
                  <div className="bo-onb-stat">
                    <strong
                      style={{
                        color:
                          progress.mandatoryPendingDocs === 0 && progress.pct === 100
                            ? "var(--bo-green)"
                            : "var(--bo-amber)",
                      }}
                    >
                      {progress.mandatoryPendingDocs === 0 && progress.pct === 100
                        ? "Ready"
                        : "Partial"}
                    </strong>
                    <span>
                      {progress.mandatoryPendingDocs === 0 && progress.pct === 100
                        ? "clear for immediate work kickoff"
                        : `${progress.totalSteps - progress.doneSteps} steps & ${progress.mandatoryPendingDocs} docs remaining`}
                    </span>
                  </div>
                </aside>
              </div>
            </>
          ) : null}
        </div>

        <footer className="bo-onb-modal-footer">
          <Button
            {...(step > 1 ? { leadingIcon: "chevron-left" as const } : {})}
            onClick={() => {
              if (step > 1) {
                setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
              } else {
                onClose();
              }
            }}
            size="sm"
            variant="ghost"
          >
            {step > 1 ? "Back" : "Cancel"}
          </Button>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="bo-muted bo-onb-footer-note" style={{ fontSize: 11.5 }}>
              {progress.doneSteps}/{progress.totalSteps} steps verified across{" "}
              {currentRecord.services.length}{" "}
              {currentRecord.services.length === 1 ? "service" : "services"}
            </span>
            <Button
              onClick={handleFooterPrimary}
              trailingIcon={step < 4 ? "chevron-right" : "check"}
              variant="primary"
            >
              {nextButtonLabel}
            </Button>
          </div>
        </footer>
      </section>
    </div>
  );
}
