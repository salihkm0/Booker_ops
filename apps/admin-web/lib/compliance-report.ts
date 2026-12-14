import {
  CLIENT_ROWS,
  DOCUMENT_ROWS,
  REQUEST_ROWS,
  WORK_ROWS,
  type OperationalRow,
} from "./admin-data";
import { ALL_CLIENT_DETAILS, ALL_WORK_DETAILS, type FirmId } from "./firm-data";
import {
  INDIA_CLIENT_ROWS,
  INDIA_DOCUMENT_ROWS,
  INDIA_REQUEST_ROWS,
  INDIA_WORK_ROWS,
} from "./india-data";
import {
  deriveDocsForServices,
  getServiceBlueprints,
  INDIA_ONBOARDING_RECORDS,
  UAE_ONBOARDING_RECORDS,
} from "./onboarding-data";

export type ComplianceTone = "green" | "blue" | "amber" | "orange" | "red" | "gray";

export type ComplianceRiskItem = {
  priority: "High" | "Medium";
  action: string;
  deadline: string;
  tone: ComplianceTone;
};

export type ComplianceDocRow = {
  document: string;
  requirement: "Mandatory" | "Optional";
  availability: "On file" | "Received" | "Missing";
  verification: "Verified" | "Pending review" | "Pending upload" | "Expired";
  expiry: string;
  nextAction: string;
  tone: ComplianceTone;
};

export type ComplianceChecklistTask = {
  label: string;
  status: "Completed" | "Pending" | "Upcoming";
};

export type ComplianceWorkCard = {
  reference: string;
  title: string;
  assignee: string;
  status: string;
  statusTone: ComplianceTone;
  dueDate: string;
  completedSteps: number;
  totalSteps: number;
  pct: number;
  taxLiability?: string;
  nextAction: string;
  docExpiry?: string;
  conflictWarning?: string;
  checklist: ComplianceChecklistTask[];
};

export type PendingClientAction = {
  action: string;
  reference: string;
  due: string;
  status: string;
  tone: ComplianceTone;
};

export type ClientComplianceReportSections = {
  executiveSummary: boolean;
  attentionRequired: boolean;
  clientInfo: boolean;
  documentCompliance: boolean;
  workProgress: boolean;
  pendingActions: boolean;
};

export const DEFAULT_CLIENT_SECTIONS: ClientComplianceReportSections = {
  executiveSummary: true,
  attentionRequired: true,
  clientInfo: true,
  documentCompliance: true,
  workProgress: true,
  pendingActions: true,
};

export type ClientComplianceReportModel = {
  reportId: string;
  reportTitle: string;
  reportSubtitle: string;
  clientId: string;
  clientName: string;
  accountManager: string;
  reportingDate: string;
  generatedTimestamp: string;
  reportStatus: string;
  complianceStatus: "Compliant" | "Attention required" | "Action overdue";
  complianceTone: ComplianceTone;
  branding: {
    firmName: string;
    subtitle: string;
    contactLine: string;
    confidentialNotice: string;
  };
  kpis: {
    verifiedDocs: string;
    secondLabel: string;
    secondValue: number;
    secondCritical: boolean;
    thirdLabel: string;
    thirdValue: number;
    activeWork: number;
  };
  attentionItems: ComplianceRiskItem[];
  clientInfo: Array<{ field: string; value: string }>;
  documents: ComplianceDocRow[];
  workCards: ComplianceWorkCard[];
  pendingActions: PendingClientAction[];
};

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

const REFERENCE_DATE = new Date(Date.UTC(2026, 11, 7)); // 07 Dec 2026

function formatDateUtc(d: Date): string {
  const day = String(d.getUTCDate()).padStart(2, "0");
  const mon = MONTHS_SHORT[d.getUTCMonth()] ?? "Dec";
  const yr = d.getUTCFullYear();
  return `${day} ${mon} ${yr}`;
}

export function parseWorkspaceDate(raw: string, isoFallback?: string): Date | null {
  if (isoFallback && /^\d{4}-\d{2}-\d{2}/.test(isoFallback)) {
    const [y, m, day] = isoFallback.split("-").map(Number);
    if (y && m && day) return new Date(Date.UTC(y, m - 1, day));
  }
  const clean = raw
    .replace(/^Exp:\s*/i, "")
    .replace(/^Sent\s+/i, "")
    .trim();
  if (/^today\b/i.test(clean)) return REFERENCE_DATE;
  if (/^tomorrow\b/i.test(clean)) return new Date(Date.UTC(2026, 11, 8));

  const dmy = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    return new Date(Date.UTC(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1])));
  }

  const mdyComma = clean.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s*(\d{4})?$/);
  if (mdyComma) {
    const mon = MONTH_INDEX[mdyComma[1]!.toLowerCase()];
    if (mon !== undefined) {
      const year = mdyComma[3] ? Number(mdyComma[3]) : 2026;
      return new Date(Date.UTC(year, mon, Number(mdyComma[2])));
    }
  }

  const dmyText = clean.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (dmyText) {
    const mon = MONTH_INDEX[dmyText[2]!.toLowerCase()];
    if (mon !== undefined) {
      return new Date(Date.UTC(Number(dmyText[3]), mon, Number(dmyText[1])));
    }
  }
  return null;
}

export function formatAbsoluteDate(
  raw: string,
  firm: FirmId,
  options?: { isoFallback?: string; includePrefix?: boolean },
): string {
  const tz = firm === "india" ? "IST" : "GST";
  const trimmed = raw.trim();
  const isSent = /^Sent\s+/i.test(trimmed);
  const withoutSent = trimmed
    .replace(/^Sent\s+/i, "")
    .replace(/^Exp:\s*/i, "")
    .trim();

  const timeMatch = withoutSent.match(/^today,\s*(.+)$/i);
  if (timeMatch) {
    return `${formatDateUtc(REFERENCE_DATE)}, ${timeMatch[1]} ${tz}`;
  }
  if (/^tomorrow\b/i.test(withoutSent)) {
    return formatDateUtc(new Date(Date.UTC(2026, 11, 8)));
  }

  const parsed = parseWorkspaceDate(withoutSent, options?.isoFallback);
  if (parsed) {
    const formatted = formatDateUtc(parsed);
    if (isSent && options?.includePrefix !== false) {
      return `Sent on ${formatted}`;
    }
    return formatted;
  }

  const sinceMatch = withoutSent.match(/^Active since\s+(.+)$/i);
  if (sinceMatch) return `Since ${sinceMatch[1]}`;
  return withoutSent || "07 Dec 2026";
}

function parseStepsCount(metric: string): { done: number; total: number } | null {
  const m = metric.match(/(\d+)\s*\/\s*(\d+)/);
  if (!m) return null;
  return { done: Number(m[1]), total: Number(m[2]) };
}

function findMatchingVaultDoc(
  docName: string,
  vaultDocs: OperationalRow[],
): OperationalRow | undefined {
  const tokens = docName
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 4 && t !== "letter" && t !== "certificate");
  return vaultDocs.find((vd) => {
    const hay = vd.title.toLowerCase();
    return tokens.some((tok) => hay.includes(tok));
  });
}

function mapWorkTone(status: string): ComplianceTone {
  if (status === "Completed") return "green";
  if (status === "Overdue" || status === "Blocked") return "red";
  if (status === "Waiting on client") return "amber";
  if (status === "Under review" || status === "In progress") return "blue";
  return "gray";
}

export function buildClientComplianceReport({
  reportId,
  reportTitle,
  reportStatus,
  period,
  firm,
  clientId,
  clientName,
  whiteLabel = true,
}: {
  reportId: string;
  reportTitle: string;
  reportStatus: string;
  period: string;
  firm: FirmId;
  clientId?: string;
  clientName?: string;
  whiteLabel?: boolean;
}): ClientComplianceReportModel {
  const tz = firm === "india" ? "IST" : "GST";
  const reportingDate = formatDateUtc(REFERENCE_DATE);
  const generatedTimestamp = `${reportingDate}, 09:30 ${tz}`;

  const allClients = firm === "india" ? INDIA_CLIENT_ROWS : CLIENT_ROWS;
  const docs = firm === "india" ? INDIA_DOCUMENT_ROWS : DOCUMENT_ROWS;
  const requests = firm === "india" ? INDIA_REQUEST_ROWS : REQUEST_ROWS;
  const work = firm === "india" ? INDIA_WORK_ROWS : WORK_ROWS;
  const onboardingRecords =
    firm === "india" ? INDIA_ONBOARDING_RECORDS : UAE_ONBOARDING_RECORDS;

  const idNeedle = (clientId ?? "").toLowerCase();
  const nameNeedle = (clientName ?? "").split(/\s+/).slice(0, 2).join(" ").toLowerCase();
  const matchesClient = (text: string) => {
    const lower = text.toLowerCase();
    return Boolean(
      (idNeedle && lower.includes(idNeedle)) ||
      (nameNeedle && lower.includes(nameNeedle)),
    );
  };

  const clientProfile = allClients.find(
    (c) => (idNeedle && c.id.toLowerCase() === idNeedle) || matchesClient(c.title),
  );
  const resolvedId = clientProfile?.id ?? clientId ?? "CLIENT";
  const resolvedName = clientProfile?.title ?? clientName ?? "Client";
  const clientMeta = ALL_CLIENT_DETAILS[resolvedId];
  const onboardingRecord = onboardingRecords.find(
    (o) =>
      (idNeedle && o.customerId.toLowerCase() === idNeedle) ||
      matchesClient(o.clientName),
  );

  const clientDocs = docs.filter(
    (d) => matchesClient(d.subtitle) || matchesClient(d.title),
  );
  const clientWork = work.filter(
    (w) => matchesClient(w.subtitle) || matchesClient(w.title),
  );
  const clientRequests = requests.filter(
    (r) => matchesClient(r.subtitle) || matchesClient(r.title),
  );

  // Build consistent Document Compliance rows (no conflicting "Action required" + "On file")
  const complianceDocs: ComplianceDocRow[] = [];
  const seenDocNames = new Set<string>();

  const pushDocFromOnboarding = (
    name: string,
    mandatory: boolean,
    onbStatus?: "Verified" | "Received" | "Pending" | "Rejected",
    expiryRaw?: string,
  ) => {
    const key = name.toLowerCase();
    if (seenDocNames.has(key)) return;
    seenDocNames.add(key);

    const vaultDoc = findMatchingVaultDoc(name, clientDocs);
    const expiryAbs = vaultDoc
      ? formatAbsoluteDate(vaultDoc.date, firm)
      : expiryRaw
        ? formatAbsoluteDate(expiryRaw, firm)
        : "—";

    if (vaultDoc?.status === "Expired") {
      complianceDocs.push({
        document: name,
        requirement: mandatory ? "Mandatory" : "Optional",
        availability: "On file",
        verification: "Expired",
        expiry: expiryAbs,
        nextAction: `Renewal required immediately (expired ${expiryAbs})`,
        tone: "red",
      });
      return;
    }

    if (vaultDoc?.status === "Expiring soon") {
      complianceDocs.push({
        document: name,
        requirement: mandatory ? "Mandatory" : "Optional",
        availability: "On file",
        verification: "Verified",
        expiry: expiryAbs,
        nextAction: `Renewal required before ${expiryAbs}`,
        tone: "orange",
      });
      return;
    }

    if (vaultDoc?.status === "Valid" || onbStatus === "Verified") {
      complianceDocs.push({
        document: name,
        requirement: mandatory ? "Mandatory" : "Optional",
        availability: "On file",
        verification: "Verified",
        expiry: expiryAbs,
        nextAction: "No action required",
        tone: "green",
      });
      return;
    }

    if (onbStatus === "Received") {
      complianceDocs.push({
        document: name,
        requirement: mandatory ? "Mandatory" : "Optional",
        availability: "Received",
        verification: "Pending review",
        expiry: expiryAbs,
        nextAction: "Accountant to verify",
        tone: "amber",
      });
      return;
    }

    if (
      onbStatus === "Pending" ||
      onbStatus === "Rejected" ||
      clientProfile?.status === "Needs docs"
    ) {
      complianceDocs.push({
        document: name,
        requirement: mandatory ? "Mandatory" : "Optional",
        availability: "Missing",
        verification: "Pending upload",
        expiry: expiryAbs,
        nextAction: mandatory
          ? "Client upload required"
          : "Optional — upload if available",
        tone: mandatory ? "red" : "gray",
      });
      return;
    }

    // Active established client without active onboarding blocker: on file, pending verification check if not vault-logged
    complianceDocs.push({
      document: name,
      requirement: mandatory ? "Mandatory" : "Optional",
      availability: "On file",
      verification: mandatory ? "Pending review" : "Verified",
      expiry: expiryAbs,
      nextAction: mandatory
        ? "Accountant to confirm on file"
        : "Optional reference on file",
      tone: mandatory ? "blue" : "gray",
    });
  };

  if (onboardingRecord) {
    onboardingRecord.docs.forEach((d) =>
      pushDocFromOnboarding(d.documentName, d.mandatory, d.status, d.expiryDate),
    );
  } else {
    const blueprints = getServiceBlueprints(firm);
    const serviceHay = [
      clientProfile?.category ?? "",
      ...(clientMeta?.subscribedServices ?? []),
    ]
      .join(" ")
      .toLowerCase();
    const terms = serviceHay.split(/[+,/\s&]+/).filter((t) => t.length >= 3);
    const matchedBps = blueprints.filter((bp) => {
      const hay = `${bp.name} ${bp.department}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    const derivedDocs = deriveDocsForServices(
      matchedBps.length > 0 ? matchedBps : blueprints.slice(0, 2),
      resolvedId.toLowerCase(),
    );
    derivedDocs.forEach((d) => pushDocFromOnboarding(d.documentName, d.mandatory));
  }

  // Include any vault docs that didn't map cleanly to a blueprint doc
  clientDocs.forEach((vd) => {
    const cleanTitle = vd.title.replace(/\s*[—–-]\s*[^—–-]+$/, "").trim();
    if (
      !complianceDocs.some((cd) =>
        cd.document.toLowerCase().includes(cleanTitle.split(" ")[0]?.toLowerCase() ?? ""),
      )
    ) {
      complianceDocs.push({
        document: cleanTitle,
        requirement: "Mandatory",
        availability: "On file",
        verification: vd.status === "Expired" ? "Expired" : "Verified",
        expiry: formatAbsoluteDate(vd.date, firm),
        nextAction:
          vd.status === "Expiring soon"
            ? `Renewal required before ${formatAbsoluteDate(vd.date, firm)}`
            : vd.status === "Expired"
              ? "Renewal required immediately"
              : "No action required",
        tone:
          vd.status === "Expired"
            ? "red"
            : vd.status === "Expiring soon"
              ? "orange"
              : "green",
      });
    }
  });

  // Build Work & Filing cards with structured checklist tasks and conflict detection
  const expiringVaultDocs = clientDocs
    .filter((d) => d.status === "Expiring soon" || d.status === "Expired")
    .map((d) => ({
      row: d,
      parsedDate: parseWorkspaceDate(d.date),
      absDate: formatAbsoluteDate(d.date, firm),
    }));

  const workCards: ComplianceWorkCard[] = clientWork.map((w) => {
    const detail = ALL_WORK_DETAILS[w.id];
    const linkedReq = detail?.linkedRequestId
      ? requests.find((r) => r.id === detail.linkedRequestId)
      : undefined;
    const dueAbs = formatAbsoluteDate(w.date, firm, {
      ...(w.isoDate ? { isoFallback: w.isoDate } : {}),
    });
    const dueParsed = parseWorkspaceDate(w.date, w.isoDate);

    let doneCount = 0;
    let totalCount = 0;
    let checklist: ComplianceChecklistTask[] = [];
    if (detail && detail.checklist.length > 0) {
      doneCount = detail.checklist.filter((c) => c.done).length;
      totalCount = detail.checklist.length;
      let firstPendingAssigned = false;
      checklist = detail.checklist.map((c) => {
        if (c.done) return { label: c.label, status: "Completed" };
        if (!firstPendingAssigned) {
          firstPendingAssigned = true;
          return { label: c.label, status: "Pending" };
        }
        return { label: c.label, status: "Upcoming" };
      });
    } else {
      const parsedSteps = parseStepsCount(w.amountOrMetric);
      doneCount = parsedSteps?.done ?? 0;
      totalCount = parsedSteps?.total ?? 0;
    }

    const pct =
      totalCount > 0 ? Math.min(100, Math.round((doneCount / totalCount) * 100)) : 0;

    // Check renewal vs expiry conflict
    let docExpiry: string | undefined;
    let conflictWarning: string | undefined;
    if (/renewal|license|licence|kyc|ubo/i.test(w.title) && dueParsed) {
      const matchingExp = expiringVaultDocs.find((ed) => ed.parsedDate !== null);
      if (matchingExp && matchingExp.parsedDate) {
        docExpiry = matchingExp.absDate;
        if (dueParsed.getTime() > matchingExp.parsedDate.getTime()) {
          const diffDays = Math.round(
            (dueParsed.getTime() - matchingExp.parsedDate.getTime()) /
              (1000 * 60 * 60 * 24),
          );
          conflictWarning = `Deadline (${dueAbs}) exceeds expiry (${matchingExp.absDate}) by ${diffDays} day${diffDays === 1 ? "" : "s"}`;
        }
      }
    }

    const nextPending = checklist.find((c) => c.status === "Pending");
    const taxLiability =
      linkedReq && /(AED|INR)\s*[\d,]+/i.test(linkedReq.amountOrMetric)
        ? linkedReq.amountOrMetric.replace(/([\d,]+)$/, "$1.00")
        : undefined;

    return {
      reference: w.id,
      title: w.title,
      assignee: w.owner,
      status: w.status,
      statusTone: mapWorkTone(w.status),
      dueDate: dueAbs,
      completedSteps: doneCount,
      totalSteps: totalCount,
      pct,
      ...(taxLiability ? { taxLiability } : {}),
      nextAction:
        nextPending?.label ?? (w.status === "Completed" ? "Delivered" : w.status),
      ...(docExpiry ? { docExpiry } : {}),
      ...(conflictWarning ? { conflictWarning } : {}),
      checklist,
    };
  });

  // Reconcile checklist step statuses against actual document verification states
  const docByKeyword = (label: string) => {
    const lower = label.toLowerCase();
    return complianceDocs.find((cd) => {
      if (lower.includes("delegation") || lower.includes("emaratax")) {
        return cd.document.toLowerCase().includes("delegation");
      }
      if (lower.includes("census") || lower.includes("iban")) {
        return cd.document.toLowerCase().includes("census");
      }
      if (lower.includes("trn")) {
        return cd.document.toLowerCase().includes("trn");
      }
      if (lower.includes("trade license") || lower.includes("trade licence")) {
        return cd.document.toLowerCase().includes("trade license");
      }
      return false;
    });
  };

  // Include Onboarding service tracks with unique references if no WK- rows exist
  if (workCards.length === 0 && onboardingRecord) {
    const goLiveAbs = formatAbsoluteDate(onboardingRecord.targetGoLive, firm, {
      isoFallback: onboardingRecord.targetGoLive,
    });
    onboardingRecord.services.forEach((srv, srvIdx) => {
      let firstPending = false;
      const tasks: ComplianceChecklistTask[] = srv.steps.map((s) => {
        const linkedDoc = docByKeyword(s.title);
        if (
          linkedDoc &&
          (linkedDoc.availability === "Missing" ||
            linkedDoc.verification === "Pending review")
        ) {
          const suffix =
            linkedDoc.verification === "Pending review"
              ? " (confirmation under verification)"
              : " (awaiting document upload)";
          return {
            label:
              s.title.includes("under verification") || s.title.includes("awaiting")
                ? s.title
                : `${s.title}${suffix}`,
            status: "Pending",
          };
        }
        if (s.status === "Done") return { label: s.title, status: "Completed" };
        if (!firstPending) {
          firstPending = true;
          return { label: s.title, status: "Pending" };
        }
        return { label: s.title, status: "Upcoming" };
      });
      const done = tasks.filter((t) => t.status === "Completed").length;
      const blocked = srv.steps.some((s) => s.status === "Blocked");
      const pct = tasks.length
        ? Math.min(100, Math.round((done / tasks.length) * 100))
        : 0;
      const trackRef = `${onboardingRecord.id}-${String(srvIdx + 1).padStart(2, "0")}`;
      workCards.push({
        reference: trackRef,
        title: srv.serviceName,
        assignee: onboardingRecord.owner,
        status: blocked ? "Blocked" : done === tasks.length ? "Completed" : "In progress",
        statusTone: blocked ? "red" : done === tasks.length ? "green" : "blue",
        dueDate: goLiveAbs,
        completedSteps: done,
        totalSteps: tasks.length,
        pct,
        nextAction:
          tasks.find((t) => t.status === "Pending")?.label ?? "Ready for handover",
        checklist: tasks,
      });
    });
  }

  const goLiveDeadline = onboardingRecord
    ? `Before ${formatAbsoluteDate(onboardingRecord.targetGoLive, firm, { isoFallback: onboardingRecord.targetGoLive })}`
    : "Before next filing cycle";

  // Pending Client Actions
  const pendingActions: PendingClientAction[] = [
    ...clientRequests
      .filter((r) => r.status !== "Acknowledged")
      .map((r) => ({
        action: /(AED|INR)\s*[\d,]+/i.test(r.amountOrMetric)
          ? `${r.title} (${r.amountOrMetric})`
          : r.title,
        reference: r.id,
        due: formatAbsoluteDate(r.date, firm),
        status: r.status,
        tone: (r.status.includes("Pending") ? "amber" : "blue") as ComplianceTone,
      })),
    ...complianceDocs
      .filter((d) => d.availability === "Missing" && d.requirement === "Mandatory")
      .map((d) => ({
        action: `Upload mandatory ${d.document}`,
        reference: resolvedId,
        due: goLiveDeadline,
        status: "Upload required",
        tone: "red" as ComplianceTone,
      })),
    ...workCards
      .filter((w) => w.status === "Waiting on client" || w.status === "Overdue")
      .map((w) => ({
        action: `Complete outstanding ${w.title.toLowerCase()}`,
        reference: w.reference,
        due: w.dueDate,
        status: w.status,
        tone: (w.status === "Overdue" ? "red" : "amber") as ComplianceTone,
      })),
  ];

  // Attention Required Priority Table (synthesized risks + conflicts)
  const attentionItems: ComplianceRiskItem[] = [];
  workCards.forEach((w) => {
    if (w.conflictWarning) {
      attentionItems.push({
        priority: "High",
        action: `${w.title}: ${w.conflictWarning}`,
        deadline: `Before ${w.docExpiry ?? w.dueDate}`,
        tone: "red",
      });
    }
  });
  complianceDocs.forEach((d) => {
    if (d.verification === "Expired") {
      attentionItems.push({
        priority: "High",
        action: `Renew expired ${d.document}`,
        deadline: `Overdue since ${d.expiry}`,
        tone: "red",
      });
    } else if (d.tone === "orange") {
      attentionItems.push({
        priority: "High",
        action: `Renew ${d.document}`,
        deadline: `Before ${d.expiry}`,
        tone: "orange",
      });
    } else if (d.availability === "Missing" && d.requirement === "Mandatory") {
      attentionItems.push({
        priority: "High",
        action: `Upload missing ${d.document}`,
        deadline: goLiveDeadline,
        tone: "red",
      });
    }
  });
  clientRequests
    .filter((r) => r.status !== "Acknowledged")
    .forEach((r) => {
      attentionItems.push({
        priority: "High",
        action: /(AED|INR)/i.test(r.amountOrMetric)
          ? `${r.title} (${r.amountOrMetric})`
          : r.title,
        deadline: formatAbsoluteDate(r.date, firm),
        tone: "amber",
      });
    });

  const pendingReviewDocsCount = complianceDocs.filter(
    (d) => d.verification === "Pending review",
  ).length;
  if (pendingReviewDocsCount > 0) {
    attentionItems.push({
      priority: "Medium",
      action: `Verify ${pendingReviewDocsCount} received document${pendingReviewDocsCount === 1 ? "" : "s"} (${complianceDocs
        .filter((d) => d.verification === "Pending review")
        .map((d) => d.document)
        .join(", ")})`,
      deadline: `Review by ${reportingDate}`,
      tone: "amber",
    });
  }

  // Overall Compliance Status: reserve "Action overdue" strictly for genuinely overdue/expired/conflicted items
  const overdueOrExpiredOrConflictCount =
    complianceDocs.filter((d) => d.verification === "Expired").length +
    workCards.filter((w) => w.status === "Overdue" || Boolean(w.conflictWarning)).length;
  const expiringSoonCount = complianceDocs.filter((d) => d.tone === "orange").length;
  const missingMandatoryCount = complianceDocs.filter(
    (d) => d.availability === "Missing" && d.requirement === "Mandatory",
  ).length;
  const hasAttention =
    missingMandatoryCount > 0 ||
    expiringSoonCount > 0 ||
    pendingActions.length > 0 ||
    pendingReviewDocsCount > 0;

  const complianceStatus: ClientComplianceReportModel["complianceStatus"] =
    overdueOrExpiredOrConflictCount > 0
      ? "Action overdue"
      : hasAttention
        ? "Attention required"
        : "Compliant";

  const complianceTone: ComplianceTone =
    complianceStatus === "Action overdue"
      ? "red"
      : complianceStatus === "Attention required"
        ? "amber"
        : "green";

  const verifiedCount = complianceDocs.filter(
    (d) => d.verification === "Verified",
  ).length;
  const openApprovalCount = clientRequests.filter(
    (r) => r.status !== "Acknowledged",
  ).length;

  const secondValue =
    overdueOrExpiredOrConflictCount > 0 || expiringSoonCount > 0
      ? overdueOrExpiredOrConflictCount + expiringSoonCount
      : missingMandatoryCount;
  const secondLabel =
    overdueOrExpiredOrConflictCount > 0
      ? "Overdue / expiring"
      : expiringSoonCount > 0
        ? "Expiring documents"
        : "Missing documents";

  const thirdValue = openApprovalCount > 0 ? openApprovalCount : pendingReviewDocsCount;
  const thirdLabel = openApprovalCount > 0 ? "Pending approvals" : "Pending review";

  const accountStatusLabel =
    clientProfile?.status === "Needs docs"
      ? "Documents required"
      : (clientProfile?.status ?? "Active");

  const clientInfo: Array<{ field: string; value: string }> = [
    { field: "Company name", value: resolvedName },
    {
      field: firm === "india" ? "GSTIN / Registration" : "TRN",
      value: clientMeta?.trn ?? "Not provided",
    },
    {
      field: "Jurisdiction",
      value:
        clientMeta?.entityType ??
        clientProfile?.subtitle.split(" · ").find((s) => !s.startsWith("TRN")) ??
        (firm === "india" ? "India" : "UAE"),
    },
    {
      field: "Services",
      value:
        clientMeta?.subscribedServices.join(", ") ??
        (clientProfile?.category || "Tax & Bookkeeping"),
    },
    { field: "Account status", value: accountStatusLabel },
    {
      field: "Primary contact",
      value: clientMeta?.portalUsers[0] ?? "Not provided",
    },
  ];

  const practiceName = whiteLabel
    ? firm === "india"
      ? "Booker Advisory India LLP"
      : "Booker Advisory & Tax Partners"
    : "Booker Ops Practice Management";

  return {
    reportId,
    reportTitle: reportTitle.includes("Client Compliance")
      ? reportTitle
      : `Client Compliance Report`,
    reportSubtitle: `${resolvedName} · KYC, Tax Filing & Compliance (${period})`,
    clientId: resolvedId,
    clientName: resolvedName,
    accountManager: clientProfile?.owner ?? "A. Khan",
    reportingDate,
    generatedTimestamp,
    reportStatus,
    complianceStatus,
    complianceTone,
    branding: {
      firmName: practiceName,
      subtitle: "Tax, Accounting & Compliance",
      contactLine:
        firm === "india"
          ? "compliance@bookeradvisory.in · Mumbai & Bengaluru"
          : "compliance@bookeradvisory.ae · Dubai, UAE",
      confidentialNotice: `Confidential — Prepared exclusively for ${resolvedName}`,
    },
    kpis: {
      verifiedDocs: `${verifiedCount} / ${complianceDocs.length}`,
      secondLabel,
      secondValue,
      secondCritical: overdueOrExpiredOrConflictCount > 0,
      thirdLabel,
      thirdValue,
      activeWork: workCards.length,
    },
    attentionItems,
    clientInfo,
    documents: complianceDocs,
    workCards,
    pendingActions,
  };
}
