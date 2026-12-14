"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  EmptyState,
  Input,
  PageHeader,
  Progress,
  Select,
  Tabs,
} from "@booker-ops/ui";
import { useMemo, useState } from "react";
import { exportToCsv } from "../../lib/export-csv";
import type { FirmId } from "../../lib/firm-data";
import {
  computeRecordProgress,
  deriveDocsForServices,
  formatOnboardingDate,
  INDIA_ONBOARDING_RECORDS,
  INDIA_SERVICE_BLUEPRINTS,
  instantiateServiceOnboarding,
  UAE_ONBOARDING_RECORDS,
  UAE_SERVICE_BLUEPRINTS,
  type OnboardingClientRecord,
  type OnboardingServiceBlueprint,
} from "../../lib/onboarding-data";
import { KpiRow } from "../shared/kpi-row";
import { AssignOwnerDialog, OwnerCellButton } from "../shared/owner-picker";
import { TablePaginationFooter } from "../shared/table-pagination";
import { StatusCell } from "../shared/record-status";
import { useAdminWorkspace } from "../shell/admin-workspace-context";
import { OnboardingWizardModal } from "./onboarding-wizard-modal";
import { ServiceTemplateDialog } from "./service-template-dialog";

type WizardSession = {
  mode: "create" | "edit";
  step: 1 | 2 | 3 | 4;
  serviceId?: string;
  record: OnboardingClientRecord;
  sessionKey: string;
};

type TemplateModalSession = {
  mode: "create" | "view" | "edit";
  template: OnboardingServiceBlueprint | null;
  sessionKey: string;
};

export function OnboardingWorkspace() {
  const { activeFirm, firmConfig, clients, notify } = useAdminWorkspace();
  const [recordsByFirm, setRecordsByFirm] = useState<
    Record<FirmId, OnboardingClientRecord[]>
  >({
    uae: UAE_ONBOARDING_RECORDS,
    india: INDIA_ONBOARDING_RECORDS,
  });
  const [templatesByFirm, setTemplatesByFirm] = useState<
    Record<FirmId, OnboardingServiceBlueprint[]>
  >({
    uae: UAE_SERVICE_BLUEPRINTS,
    india: INDIA_SERVICE_BLUEPRINTS,
  });

  const [activeTab, setActiveTab] = useState("all");
  const [query, setQuery] = useState("");
  const [assigningRecord, setAssigningRecord] = useState<OnboardingClientRecord | null>(
    null,
  );
  const [onbPage, setOnbPage] = useState(1);
  const onbPageSize = 8;
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkOwner, setBulkOwner] = useState("");
  const [wizard, setWizard] = useState<WizardSession | null>(null);
  const [templateModal, setTemplateModal] = useState<TemplateModalSession | null>(null);

  const records = recordsByFirm[activeFirm];
  const blueprints = templatesByFirm[activeFirm];
  const effectiveBulkOwner = firmConfig.owners.includes(bulkOwner)
    ? bulkOwner
    : (firmConfig.owners[0] ?? "A. Khan");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (
        activeTab === "in_progress" &&
        rec.status !== "In progress" &&
        rec.status !== "Almost ready"
      ) {
        return false;
      }
      if (activeTab === "blocked" && rec.status !== "Blocked") {
        return false;
      }
      if (activeTab === "ready" && rec.status !== "Ready for work") {
        return false;
      }
      if (activeTab === "completed" && rec.status !== "Completed") {
        return false;
      }
      if (!q) return true;
      return (
        rec.id.toLowerCase().includes(q) ||
        rec.clientName.toLowerCase().includes(q) ||
        rec.customerId.toLowerCase().includes(q) ||
        rec.owner.toLowerCase().includes(q) ||
        rec.services.some((s) => s.serviceName.toLowerCase().includes(q))
      );
    });
  }, [activeTab, query, records]);

  const aggregate = useMemo(() => {
    let totalSteps = 0;
    let doneSteps = 0;
    let totalServiceTracks = 0;
    let blockedCount = 0;
    let readyCount = 0;

    records.forEach((rec) => {
      const prog = computeRecordProgress(rec);
      totalSteps += prog.totalSteps;
      doneSteps += prog.doneSteps;
      totalServiceTracks += rec.services.length;
      if (rec.status === "Blocked" || prog.blockedSteps > 0) blockedCount += 1;
      if (rec.status === "Ready for work" || rec.status === "Completed") readyCount += 1;
    });

    const overallPct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
    return {
      totalRecords: records.length,
      totalServiceTracks,
      totalSteps,
      doneSteps,
      overallPct,
      blockedCount,
      readyCount,
    };
  }, [records]);

  function openNewWizard(preselectedBlueprint?: OnboardingServiceBlueprint) {
    const chosenBlueprints = preselectedBlueprint
      ? [preselectedBlueprint]
      : blueprints.slice(0, 2);
    const idPrefix = activeFirm === "india" ? "IN-ONB-" : "ONB-";
    const num = Math.floor(210 + Math.random() * 700);
    const newId = `${idPrefix}${num}`;

    const newRecord: OnboardingClientRecord = {
      id: newId,
      clientName: "",
      customerId: "",
      owner: firmConfig.owners[0] ?? "L. Nasser",
      reviewer: firmConfig.owners[2] ?? firmConfig.owners[0] ?? "Maya Okafor",
      targetGoLive: "2026-12-28",
      holdWorkTickets: true,
      status: "In progress",
      services: chosenBlueprints.map((bp) =>
        instantiateServiceOnboarding(bp, newId.toLowerCase(), 0),
      ),
      docs: deriveDocsForServices(chosenBlueprints, newId.toLowerCase()),
    };

    setWizard({
      mode: "create",
      step: 1,
      ...(chosenBlueprints[0] ? { serviceId: chosenBlueprints[0].id } : {}),
      record: newRecord,
      sessionKey: `create-${newId}-${Date.now()}`,
    });
  }

  function openEditWizard(record: OnboardingClientRecord, initialServiceId?: string) {
    setWizard({
      mode: "edit",
      step: 2,
      ...(initialServiceId ? { serviceId: initialServiceId } : {}),
      record,
      sessionKey: `edit-${record.id}-${initialServiceId ?? "default"}-${Date.now()}`,
    });
  }

  function handleSaveRecord(updated: OnboardingClientRecord, finalize = false) {
    setRecordsByFirm((prev) => {
      const list = prev[activeFirm];
      const exists = list.some((r) => r.id === updated.id);
      const nextList = exists
        ? list.map((r) => (r.id === updated.id ? updated : r))
        : [updated, ...list];
      return { ...prev, [activeFirm]: nextList };
    });

    if (finalize) {
      notify(
        updated.status === "Completed"
          ? `Handover complete: ${updated.clientName} (${updated.id}) notified to ${updated.owner}`
          : `Saved onboarding plan for ${updated.clientName || updated.id}`,
      );
    }
  }

  function handleExport() {
    exportToCsv(
      `${activeFirm}-onboarding-services.csv`,
      [
        "ID",
        "Client",
        "Customer ID",
        "Services",
        "Owner",
        "Docs KYC",
        "Steps Done",
        "Status",
      ],
      records.map((rec) => {
        const prog = computeRecordProgress(rec);
        return [
          rec.id,
          rec.clientName,
          rec.customerId,
          rec.services.map((s) => s.serviceName).join(" | "),
          rec.owner,
          `${prog.verifiedDocs}/${prog.totalDocs}`,
          `${prog.doneSteps}/${prog.totalSteps} (${prog.pct}%)`,
          rec.status,
        ];
      }),
    );
    notify(`Exported ${records.length} onboarding records (${firmConfig.shortRegion})`);
  }

  const allSelected =
    filtered.length > 0 && filtered.every((r) => selectedIds.includes(r.id));

  return (
    <main>
      <PageHeader
        actions={
          <>
            <Button leadingIcon="download" onClick={handleExport}>
              Export
            </Button>
            <Button leadingIcon="plus" onClick={() => openNewWizard()} variant="primary">
              Start onboarding
            </Button>
          </>
        }
        description="Track per-service onboarding checklists, verify mandatory KYC documents, and hand over ready clients to Accounts."
        title="Onboarding"
      />

      <KpiRow
        variant="progress"
        metrics={[
          {
            label: "In onboarding",
            value: String(aggregate.totalRecords),
            detail: `${aggregate.totalServiceTracks} active service tracks`,
            icon: "clipboard",
            tone: "blue",
            active: activeTab === "all",
            onClick: () => setActiveTab("all"),
          },
          {
            label: "Ready for work",
            value: String(aggregate.readyCount),
            detail: "Steps & KYC verified",
            icon: "check",
            tone: "green",
            active: activeTab === "ready",
            onClick: () => setActiveTab((prev) => (prev === "ready" ? "all" : "ready")),
          },
          {
            label: "Blocked items",
            value: String(aggregate.blockedCount),
            detail: "Awaiting client inputs",
            icon: "alert",
            tone: "amber",
            active: activeTab === "blocked",
            onClick: () =>
              setActiveTab((prev) => (prev === "blocked" ? "all" : "blocked")),
          },
          {
            label: "Step completion",
            value: `${aggregate.overallPct}%`,
            detail: `${aggregate.doneSteps} / ${aggregate.totalSteps} service steps`,
            icon: "chart",
            tone: "violet",
            active: activeTab === "in_progress",
            onClick: () =>
              setActiveTab((prev) => (prev === "in_progress" ? "all" : "in_progress")),
          },
        ]}
      />

      <Card style={{ marginBottom: 18 }}>
        <CardHeader>
          <span className="bo-panel-title">
            Firm onboarding pipeline completion ({firmConfig.shortRegion})
          </span>
        </CardHeader>
        <CardBody>
          <div
            style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}
          >
            <strong>{aggregate.overallPct}% service steps verified</strong>
            <span className="bo-muted" style={{ fontSize: 12 }}>
              {aggregate.readyCount} ready for handover · {aggregate.blockedCount} blocked
            </span>
          </div>
          <Progress value={aggregate.overallPct} />
        </CardBody>
      </Card>

      <Card style={{ marginBottom: 18 }}>
        <CardHeader>
          <div>
            <div className="bo-panel-title">Active onboarding checklists</div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
              Click any client row or service pill to open the step-by-step onboarding
              modal
            </div>
          </div>
          <Input
            aria-label="Search client or service..."
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client or service..."
            style={{ width: 250, minHeight: 34 }}
            value={query}
          />
        </CardHeader>

        <div style={{ padding: "0 16px" }}>
          <Tabs
            items={[
              { label: "All", value: "all", count: records.length },
              {
                label: "In progress",
                value: "in_progress",
                count: records.filter(
                  (r) => r.status === "In progress" || r.status === "Almost ready",
                ).length,
              },
              {
                label: "Blocked",
                value: "blocked",
                count: records.filter((r) => r.status === "Blocked").length,
              },
              {
                label: "Ready for work",
                value: "ready",
                count: records.filter((r) => r.status === "Ready for work").length,
              },
              {
                label: "Completed",
                value: "completed",
                count: records.filter((r) => r.status === "Completed").length,
              },
            ]}
            onChange={setActiveTab}
            value={activeTab}
          />
        </div>

        {selectedIds.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "10px 16px",
              background: "var(--bo-blue-soft)",
              borderBottom: "1px solid var(--bo-border)",
              fontSize: 12,
            }}
          >
            <strong>{selectedIds.length} selected</strong>
            <div
              style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
            >
              <Select
                aria-label="Bulk assign onboarding owner"
                onChange={(e) => setBulkOwner(e.target.value)}
                style={{ width: 170, minHeight: 30 }}
                value={effectiveBulkOwner}
              >
                {firmConfig.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
              <Button
                onClick={() => {
                  setRecordsByFirm((prev) => ({
                    ...prev,
                    [activeFirm]: prev[activeFirm].map((r) =>
                      selectedIds.includes(r.id)
                        ? { ...r, owner: effectiveBulkOwner }
                        : r,
                    ),
                  }));
                  notify(
                    `Assigned ${selectedIds.length} client(s) to ${effectiveBulkOwner}`,
                  );
                  setSelectedIds([]);
                }}
                size="sm"
                variant="primary"
              >
                Assign owner
              </Button>
              <Button onClick={() => setSelectedIds([])} size="sm" variant="ghost">
                Clear
              </Button>
            </div>
          </div>
        ) : null}

        <div className="bo-table-wrap">
          <table className="bo-table">
            <thead>
              <tr>
                <th style={{ width: 38 }}>
                  <Checkbox
                    ariaLabel="Select all visible onboarding rows"
                    checked={allSelected}
                    onChange={(checked) =>
                      setSelectedIds(checked ? filtered.map((r) => r.id) : [])
                    }
                  />
                </th>
                <th>Client / Customer ID</th>
                <th>Services &amp; steps</th>
                <th>Owner</th>
                <th>KYC Docs</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Overall</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered
                  .slice(
                    (Math.min(onbPage, Math.max(1, Math.ceil(filtered.length / onbPageSize))) -
                      1) *
                      onbPageSize,
                    Math.min(onbPage, Math.max(1, Math.ceil(filtered.length / onbPageSize))) *
                      onbPageSize,
                  )
                  .map((rec) => {
                  const prog = computeRecordProgress(rec);
                  const checked = selectedIds.includes(rec.id);
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => openEditWizard(rec)}
                      style={{ cursor: "pointer" }}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          ariaLabel={`Select ${rec.clientName}`}
                          checked={checked}
                          onChange={(next) =>
                            setSelectedIds((prev) =>
                              next
                                ? prev.includes(rec.id)
                                  ? prev
                                  : [...prev, rec.id]
                                : prev.filter((id) => id !== rec.id),
                            )
                          }
                        />
                      </td>
                      <td>
                        <div style={{ maxWidth: 260 }}>
                          <button
                            className="bo-record-link"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              openEditWizard(rec);
                            }}
                          >
                            {rec.clientName}
                          </button>
                          <div
                            className="bo-muted"
                            style={{ fontSize: 11, marginTop: 3 }}
                          >
                            {rec.customerId}
                            {rec.leadRef ? ` · From ${rec.leadRef}` : ""} · Go-live{" "}
                            {formatOnboardingDate(rec.targetGoLive)}
                          </div>
                        </div>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 6,
                            maxWidth: 360,
                          }}
                        >
                          {rec.services.map((srv) => {
                            const sDone = srv.steps.filter(
                              (s) => s.status === "Done",
                            ).length;
                            const sBlocked = srv.steps.some(
                              (s) => s.status === "Blocked",
                            );
                            const sComplete =
                              sDone === srv.steps.length && srv.steps.length > 0;
                            return (
                              <button
                                key={srv.serviceId}
                                className="bo-onb-table-service-chip"
                                onClick={() => openEditWizard(rec, srv.serviceId)}
                                title={`Open steps for ${srv.serviceName}`}
                                type="button"
                              >
                                <span
                                  style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: 999,
                                    background: sComplete
                                      ? "var(--bo-green)"
                                      : sBlocked
                                        ? "var(--bo-danger)"
                                        : "var(--bo-blue)",
                                  }}
                                />
                                <span>{srv.serviceName}</span>
                                <strong style={{ color: "var(--bo-ink)" }}>
                                  {sDone}/{srv.steps.length}
                                </strong>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <OwnerCellButton
                          editable
                          onClick={() => setAssigningRecord(rec)}
                          owner={rec.owner}
                        />
                      </td>
                      <td>
                        {prog.verifiedDocs} / {prog.totalDocs} verified
                      </td>
                      <StatusCell value={rec.status} />
                      <td style={{ textAlign: "right", minWidth: 110 }}>
                        <div style={{ display: "grid", gap: 4, justifyItems: "end" }}>
                          <strong>
                            {prog.doneSteps}/{prog.totalSteps} ({prog.pct}%)
                          </strong>
                          <div style={{ width: 88 }}>
                            <Progress
                              tone={
                                prog.pct === 100
                                  ? "green"
                                  : prog.blockedSteps > 0
                                    ? "amber"
                                    : "blue"
                              }
                              value={prog.pct}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      description="Try clearing your search or switching onboarding status tabs."
                      icon="search"
                      title="No matching onboarding records"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <TablePaginationFooter
          onPageChange={setOnbPage}
          page={onbPage}
          pageSize={onbPageSize}
          totalItems={filtered.length}
        />
      </Card>

      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">
              Service onboarding template ({firmConfig.shortRegion})
            </div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
              Standard multi-step workflows attached automatically when onboarding a
              client for each service
            </div>
          </div>
          <div
            style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
          >
            <Badge tone="neutral">{blueprints.length} templates</Badge>
            <Button
              leadingIcon="plus"
              onClick={() =>
                setTemplateModal({
                  mode: "create",
                  template: null,
                  sessionKey: `tpl-create-${Date.now()}`,
                })
              }
              size="sm"
              variant="primary"
            >
              Add template
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {blueprints.length > 0 ? (
            <div className="bo-onb-blueprints-grid">
              {blueprints.map((bp) => (
                <div
                  key={bp.id}
                  className="bo-onb-blueprint-card"
                  data-dept={bp.department}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 10,
                      minWidth: 0,
                    }}
                  >
                    <h4 className="bo-onb-blueprint-title">{bp.name}</h4>
                    <Badge tone="neutral">{bp.frequency}</Badge>
                  </div>

                  <div className="bo-onb-blueprint-stats">
                    <div className="bo-onb-blueprint-stat">
                      <span>Department</span>
                      <strong>{bp.department}</strong>
                    </div>
                    <div className="bo-onb-blueprint-stat">
                      <span>Workflow</span>
                      <strong>{bp.defaultSteps.length} steps</strong>
                    </div>
                    <div className="bo-onb-blueprint-stat">
                      <span>Target SLA</span>
                      <strong>{bp.slaDays} days</strong>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gap: 7,
                      marginBottom: 14,
                      minWidth: 0,
                    }}
                  >
                    {bp.defaultSteps.slice(0, 3).map((stepItem, i) => (
                      <div
                        key={stepItem.title}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          minWidth: 0,
                          fontSize: 12,
                          color: "var(--bo-ink-secondary)",
                        }}
                      >
                        <span className="bo-onb-blueprint-step-num">{i + 1}</span>
                        <span
                          style={{
                            flex: 1,
                            minWidth: 0,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={stepItem.title}
                        >
                          {stepItem.title}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bo-onb-blueprint-footer">
                    <span className="bo-muted" style={{ fontSize: 11.5 }}>
                      {bp.defaultSteps.length > 3
                        ? `+${bp.defaultSteps.length - 3} more steps`
                        : "All steps shown"}
                    </span>
                    <Button
                      onClick={() =>
                        setTemplateModal({
                          mode: "view",
                          template: bp,
                          sessionKey: `tpl-view-${bp.id}-${Date.now()}`,
                        })
                      }
                      size="sm"
                      trailingIcon="chevron-right"
                      variant="secondary"
                    >
                      View template
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              action={
                <Button
                  leadingIcon="plus"
                  onClick={() =>
                    setTemplateModal({
                      mode: "create",
                      template: null,
                      sessionKey: `tpl-create-${Date.now()}`,
                    })
                  }
                  size="sm"
                  variant="primary"
                >
                  Add template
                </Button>
              }
              description="Create a service onboarding template to define default steps and KYC documents."
              icon="clipboard"
              title="No service templates configured"
            />
          )}
        </CardBody>
      </Card>

      <AssignOwnerDialog
        currentOwner={assigningRecord?.owner ?? firmConfig.owners[0] ?? "A. Khan"}
        key={assigningRecord ? `assign-onb-${assigningRecord.id}` : "assign-onb-closed"}
        onClose={() => setAssigningRecord(null)}
        onConfirm={(nextOwner) => {
          if (!assigningRecord) return;
          handleSaveRecord({ ...assigningRecord, owner: nextOwner }, false);
          notify(`Assigned ${assigningRecord.clientName} onboarding to ${nextOwner}`);
        }}
        open={assigningRecord !== null}
        owners={firmConfig.owners}
        recordLabel={
          assigningRecord
            ? `${assigningRecord.customerId} · ${assigningRecord.clientName}`
            : ""
        }
      />

      {wizard ? (
        <OnboardingWizardModal
          key={wizard.sessionKey}
          clients={clients}
          firm={activeFirm}
          initialRecord={wizard.record}
          {...(wizard.serviceId ? { initialServiceId: wizard.serviceId } : {})}
          initialStep={wizard.step}
          mode={wizard.mode}
          onClose={() => setWizard(null)}
          onNotify={notify}
          onSaveRecord={handleSaveRecord}
          open={true}
          owners={firmConfig.owners}
          templates={blueprints}
        />
      ) : null}

      {templateModal ? (
        <ServiceTemplateDialog
          key={templateModal.sessionKey}
          firm={activeFirm}
          initialMode={templateModal.mode}
          onClose={() => setTemplateModal(null)}
          onDelete={(templateId) => {
            const removed = blueprints.find((b) => b.id === templateId);
            setTemplatesByFirm((prev) => ({
              ...prev,
              [activeFirm]: prev[activeFirm].filter((b) => b.id !== templateId),
            }));
            notify(
              removed
                ? `Deleted service template: ${removed.name}`
                : "Deleted service template",
            );
          }}
          onNotify={notify}
          onSave={(saved, isNew) => {
            setTemplatesByFirm((prev) => {
              const list = prev[activeFirm];
              const nextList = isNew
                ? [...list, saved]
                : list.map((b) => (b.id === saved.id ? saved : b));
              return { ...prev, [activeFirm]: nextList };
            });
            if (!isNew) {
              setTemplateModal((prev) => (prev ? { ...prev, template: saved } : null));
            }
            notify(
              isNew
                ? `Added service template: ${saved.name}`
                : `Updated service template: ${saved.name}`,
            );
          }}
          open={true}
          template={templateModal.template}
        />
      ) : null}
    </main>
  );
}
