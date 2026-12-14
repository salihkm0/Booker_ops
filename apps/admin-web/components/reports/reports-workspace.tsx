"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Tabs,
} from "@booker-ops/ui";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  DOCUMENT_ROWS,
  REPORT_SUMMARY_ROWS,
  WORK_ROWS,
  type OperationalRow,
} from "../../lib/admin-data";
import {
  buildClientComplianceReport,
  DEFAULT_CLIENT_SECTIONS,
  formatAbsoluteDate,
  type ClientComplianceReportModel,
  type ClientComplianceReportSections,
} from "../../lib/compliance-report";
import {
  exportClientCompliancePdf,
  exportToCsv,
  exportToPdf,
} from "../../lib/export-csv";
import { formatCompactCurrency, getFirmLeads, type FirmId } from "../../lib/firm-data";
import {
  INDIA_DOCUMENT_ROWS,
  INDIA_REPORT_ROWS,
  INDIA_WORK_ROWS,
} from "../../lib/india-data";
import { StatusLabel } from "../shared/record-status";
import { KpiRow } from "../shared/kpi-row";
import { AssignOwnerDialog, OwnerCellButton } from "../shared/owner-picker";
import { TablePaginationFooter } from "../shared/table-pagination";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

type ReportScope = "firm" | "client";
type ReportFileFormat = "pdf" | "csv";
type SortKey = "title" | "category" | "owner" | "date" | "amountOrMetric";

type ReportItem = OperationalRow & {
  scope: ReportScope;
  fileFormat: ReportFileFormat;
  clientId?: string;
  clientName?: string;
  publishedChannel?: string;
};

type FirmDataset = {
  headers: string[];
  rows: Array<Array<string | number>>;
  summaryMetric: string;
  subtitle: string;
};

const FIRM_TEMPLATES = [
  {
    id: "sales-attribution",
    category: "Sales Analytics",
    defaultTitle: (firm: FirmId) =>
      firm === "india"
        ? "India Lead Source & Campaign Attribution"
        : "Lead Source & Campaign Attribution",
    defaultPeriod: (firm: FirmId) => (firm === "india" ? "Q3 FY26" : "Q4 2026"),
  },
  {
    id: "compliance-expiry",
    category: "Compliance",
    defaultTitle: (firm: FirmId) =>
      firm === "india"
        ? "GSTIN / DSC / ROC Expiry Compliance Register"
        : "Document Expiry & Compliance Risk Register",
    defaultPeriod: () => "07 Dec 2026",
  },
  {
    id: "capacity-forecast",
    category: "Operations Forecast",
    defaultTitle: (firm: FirmId) =>
      firm === "india"
        ? "12-Month Recurring Compliance & Tax Capacity Forecast"
        : "12-Month Recurring Work Capacity Forecast",
    defaultPeriod: () => "Dec 2026 - Nov 2027",
  },
  {
    id: "sla-governance",
    category: "SLA Governance",
    defaultTitle: () => "Overdue & Escalation SLA Performance",
    defaultPeriod: () => "Last 30 days",
  },
] as const;

const CLIENT_TEMPLATES = [
  {
    id: "client-compliance",
    category: "Client Compliance",
    defaultTitle: (clientName: string) => `${clientName} — Client Compliance Report`,
    defaultPeriod: () => "Dec 2026",
  },
  {
    id: "client-delivery",
    category: "Client Delivery",
    defaultTitle: (clientName: string) =>
      `${clientName} — Monthly Close & Filing Summary`,
    defaultPeriod: () => "Dec 2026",
  },
] as const;

function parseNumericFee(fee: string): number {
  const digits = fee.replace(/[^0-9.]/g, "");
  return Number(digits) || 0;
}

function buildInitialReports(firm: FirmId): ReportItem[] {
  const baseRows = firm === "india" ? INDIA_REPORT_ROWS : REPORT_SUMMARY_ROWS;
  const firmItems: ReportItem[] = baseRows.map((row) => ({
    ...row,
    date: formatAbsoluteDate(row.date, firm),
    scope: "firm",
    fileFormat: "pdf",
  }));

  const clientSeeds: Array<{
    id: string;
    title: string;
    owner: string;
    category: string;
    date: string;
    status: string;
    tone: OperationalRow["tone"];
    clientId: string;
    clientName: string;
  }> =
    firm === "india"
      ? [
          {
            id: "IN-REP-05",
            title: "Kaveri Agro Tech Pvt Ltd — Client Compliance Report",
            owner: "A. Iyer",
            category: "Client Compliance",
            date: "Dec 2026",
            status: "Ready",
            tone: "green",
            clientId: "CUST-2089",
            clientName: "Kaveri Agro Tech Pvt Ltd",
          },
          {
            id: "IN-REP-06",
            title: "Mehta Pharma Exports Pvt Ltd — Compliance & TDS Report",
            owner: "P. Sharma",
            category: "Client Compliance",
            date: "07 Dec 2026",
            status: "Ready",
            tone: "green",
            clientId: "CUST-2042",
            clientName: "Mehta Pharma Exports Pvt Ltd",
          },
        ]
      : [
          {
            id: "REP-05",
            title: "Crescent Hospitality Group — Monthly Close & VAT Compliance",
            owner: "M. Ali",
            category: "Client Delivery",
            date: "Dec 2026",
            status: "Ready",
            tone: "green",
            clientId: "CUST-1135",
            clientName: "Crescent Hospitality Group",
          },
          {
            id: "REP-06",
            title: "Northwind Trading LLC — Client Compliance Report",
            owner: "A. Khan",
            category: "Client Compliance",
            date: "07 Dec 2026",
            status: "Ready",
            tone: "green",
            clientId: "CUST-1042",
            clientName: "Northwind Trading LLC",
          },
        ];

  const clientItems: ReportItem[] = clientSeeds.map((seed) => {
    const model = buildClientComplianceReport({
      reportId: seed.id,
      reportTitle: seed.title,
      reportStatus: seed.status,
      period: seed.date,
      firm,
      clientId: seed.clientId,
      clientName: seed.clientName,
    });
    return {
      ...seed,
      scope: "client",
      fileFormat: "pdf",
      subtitle: `${seed.clientId} · ${model.kpis.verifiedDocs} docs verified · ${model.kpis.thirdValue} ${model.kpis.thirdLabel.toLowerCase()}`,
      amountOrMetric: model.complianceStatus,
    };
  });

  return [...clientItems, ...firmItems];
}

function buildFirmDataset(
  category: string,
  firm: FirmId,
  currency: "AED" | "INR",
): FirmDataset {
  const leads = getFirmLeads(firm);
  const docs = firm === "india" ? INDIA_DOCUMENT_ROWS : DOCUMENT_ROWS;
  const work = firm === "india" ? INDIA_WORK_ROWS : WORK_ROWS;

  if (category === "Sales Analytics") {
    const wonLeads = leads.filter((l) => l.stage === "Won");
    const totalWon = wonLeads.reduce((sum, l) => sum + parseNumericFee(l.fee), 0);
    const rows = leads.map((l) => [
      l.id,
      l.company,
      l.contact,
      l.phone,
      l.source,
      l.campaign,
      l.owner,
      l.stage,
      formatAbsoluteDate(l.followUp, firm),
      l.fee,
    ]);
    return {
      headers: [
        "Lead ID",
        "Company",
        "Contact",
        "Phone",
        "Source",
        "Campaign",
        "Owner",
        "Stage",
        "Follow-up",
        "Est. Fee",
      ],
      rows,
      summaryMetric: `${formatCompactCurrency(totalWon, currency)} won`,
      subtitle: `Full lead attribution register (${leads.length} leads · ${wonLeads.length} won)`,
    };
  }

  if (category === "Compliance") {
    const flaggedCount = docs.filter(
      (d) => d.status === "Expiring soon" || d.status === "Expired",
    ).length;
    const rows = docs.map((d) => [
      d.id,
      d.title,
      d.subtitle,
      d.category,
      d.owner,
      formatAbsoluteDate(d.date, firm),
      d.status,
      d.amountOrMetric,
    ]);
    return {
      headers: [
        "Doc ID",
        "Document",
        "Client / Reference",
        "Category",
        "Owner",
        "Expiry",
        "Status",
        "Notes",
      ],
      rows,
      summaryMetric: `${flaggedCount} flagged`,
      subtitle: `Full compliance & KYC expiry register (${docs.length} documents · ${flaggedCount} flagged)`,
    };
  }

  if (category === "Operations Forecast") {
    const rows = work.map((w) => [
      w.id,
      w.title,
      w.subtitle,
      w.category,
      w.owner,
      formatAbsoluteDate(w.date, firm, {
        ...(w.isoDate ? { isoFallback: w.isoDate } : {}),
      }),
      w.status,
      w.amountOrMetric,
    ]);
    const projected = work.length * 12;
    return {
      headers: [
        "Work ID",
        "Deliverable",
        "Client / Reference",
        "Service Line",
        "Owner",
        "Due Date",
        "Status",
        "Checklist",
      ],
      rows,
      summaryMetric: `${projected} items`,
      subtitle: `Full work & recurring capacity register (${work.length} active · ${projected} annualised)`,
    };
  }

  const onTimePct = firm === "india" ? "95.4%" : "94.2%";
  const overdueCount = work.filter((w) => w.status === "Overdue").length;
  const rows = work.map((w) => [
    w.id,
    w.title,
    w.subtitle,
    w.owner,
    formatAbsoluteDate(w.date, firm, {
      ...(w.isoDate ? { isoFallback: w.isoDate } : {}),
    }),
    w.status,
    w.status === "Overdue" ? "Escalated" : "Within SLA",
    w.amountOrMetric,
  ]);
  return {
    headers: [
      "Work ID",
      "Deliverable",
      "Client / Reference",
      "Owner",
      "Due Date",
      "Status",
      "SLA State",
      "Checklist",
    ],
    rows,
    summaryMetric: `${onTimePct} SLA`,
    subtitle: `Full SLA governance & escalation register (${onTimePct} on-time · ${overdueCount} overdue)`,
  };
}

function buildClientCsvDataset(
  model: ClientComplianceReportModel,
  sections: ClientComplianceReportSections,
): { headers: string[]; rows: Array<Array<string | number>> } {
  const rows: Array<Array<string | number>> = [];
  if (sections.executiveSummary) {
    rows.push(
      [
        "Executive Summary",
        "Reporting Date",
        model.reportingDate,
        model.reportStatus,
        model.complianceStatus,
      ],
      ["Executive Summary", "Documents Verified", model.kpis.verifiedDocs, "-", "-"],
      ["Executive Summary", model.kpis.secondLabel, model.kpis.secondValue, "-", "-"],
      ["Executive Summary", model.kpis.thirdLabel, model.kpis.thirdValue, "-", "-"],
      ["Executive Summary", "Active Work Items", model.kpis.activeWork, "-", "-"],
    );
  }
  if (sections.attentionRequired) {
    model.attentionItems.forEach((item) => {
      rows.push([
        "Attention Required",
        item.action,
        item.deadline,
        item.priority,
        item.priority,
      ]);
    });
  }
  if (sections.clientInfo) {
    model.clientInfo.forEach((info) => {
      rows.push(["Client Info", info.field, info.value, "-", "-"]);
    });
  }
  if (sections.documentCompliance) {
    model.documents.forEach((doc) => {
      rows.push([
        "Document Compliance",
        doc.document,
        `${doc.availability} | ${doc.nextAction}`,
        doc.requirement,
        doc.verification,
      ]);
    });
  }
  if (sections.workProgress) {
    model.workCards.forEach((wc) => {
      rows.push([
        "Work Progress",
        `${wc.reference} - ${wc.title}`,
        `Deadline: ${wc.dueDate} | Next: ${wc.nextAction}${wc.conflictWarning ? ` | Conflict: ${wc.conflictWarning}` : ""}`,
        `${wc.pct}% (${wc.completedSteps}/${wc.totalSteps})`,
        wc.status,
      ]);
      wc.checklist.forEach((task) => {
        rows.push([
          "Checklist Step",
          `${wc.reference} - ${task.label}`,
          "-",
          "-",
          task.status,
        ]);
      });
    });
  }
  if (sections.pendingActions) {
    model.pendingActions.forEach((pa) => {
      rows.push([
        "Pending Action",
        pa.action,
        `Ref: ${pa.reference} | Due: ${pa.due}`,
        "-",
        pa.status,
      ]);
    });
  }
  return {
    headers: [
      "Section",
      "Item / Field",
      "Details / Action",
      "Metric / Requirement",
      "Status",
    ],
    rows,
  };
}

export function ReportsWorkspace() {
  const { activeFirm, firmConfig, clients, shareReportToChat, notify } =
    useAdminWorkspace();

  const [reportsByFirm, setReportsByFirm] = useState<Record<FirmId, ReportItem[]>>({
    uae: buildInitialReports("uae"),
    india: buildInitialReports("india"),
  });
  const [activeTab, setActiveTab] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [periodFilter, setPeriodFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [assigningReport, setAssigningReport] = useState<ReportItem | null>(null);
  const [reportsPage, setReportsPage] = useState(1);
  const reportsPageSize = 8;
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);

  const [genScope, setGenScope] = useState<ReportScope>("client");
  const [genClientId, setGenClientId] = useState(clients[0]?.id ?? "");
  const [genTplId, setGenTplId] = useState<string>(CLIENT_TEMPLATES[0].id);
  const [customTitle, setCustomTitle] = useState(() =>
    CLIENT_TEMPLATES[0].defaultTitle(clients[0]?.title ?? "Client"),
  );
  const [customPeriod, setCustomPeriod] = useState(() =>
    CLIENT_TEMPLATES[0].defaultPeriod(),
  );
  const [customOwner, setCustomOwner] = useState(firmConfig.owners[0] ?? "A. Khan");
  const [genFormat, setGenFormat] = useState<ReportFileFormat>("pdf");
  const [downloadOnGenerate, setDownloadOnGenerate] = useState<"preview" | "download">(
    "preview",
  );

  const reports = reportsByFirm[activeFirm];
  const leads = getFirmLeads(activeFirm);
  const docs = activeFirm === "india" ? INDIA_DOCUMENT_ROWS : DOCUMENT_ROWS;
  const work = activeFirm === "india" ? INDIA_WORK_ROWS : WORK_ROWS;

  const wonTotal = useMemo(
    () =>
      leads
        .filter((l) => l.stage === "Won")
        .reduce((sum, l) => sum + parseNumericFee(l.fee), 0),
    [leads],
  );
  const flaggedDocsCount = useMemo(
    () =>
      docs.filter((d) => d.status === "Expiring soon" || d.status === "Expired").length,
    [docs],
  );
  const publishedCount = reports.filter((r) => r.status === "Published").length;
  const slaRate = activeFirm === "india" ? "95.4%" : "94.2%";
  const overdueWorkCount = work.filter((w) => w.status === "Overdue").length;

  const categories = useMemo(
    () => Array.from(new Set(reports.map((r) => r.category))),
    [reports],
  );
  const periods = useMemo(
    () => Array.from(new Set(reports.map((r) => r.date))),
    [reports],
  );

  function updateReport(id: string, patch: Partial<ReportItem>) {
    setReportsByFirm((prev) => ({
      ...prev,
      [activeFirm]: prev[activeFirm].map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
    setSelectedReport((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
  }

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
    }
  }

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = reports.filter((row) => {
      if (activeTab === "client" && row.scope !== "client") return false;
      if (activeTab === "firm" && row.scope !== "firm") return false;
      if (activeTab === "published" && row.status !== "Published") return false;
      if (categoryFilter !== "all" && row.category !== categoryFilter) return false;
      if (periodFilter !== "all" && row.date !== periodFilter) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.subtitle.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q) ||
        (row.clientName ?? "").toLowerCase().includes(q)
      );
    });

    if (!sortKey) return list;
    return [...list].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [reports, activeTab, categoryFilter, periodFilter, query, sortKey, sortDir]);

  const activeClientModel = useMemo(() => {
    if (!selectedReport || selectedReport.scope !== "client") return null;
    return buildClientComplianceReport({
      reportId: selectedReport.id,
      reportTitle: selectedReport.title,
      reportStatus: selectedReport.status,
      period: selectedReport.date,
      firm: activeFirm,
      ...(selectedReport.clientId ? { clientId: selectedReport.clientId } : {}),
      ...(selectedReport.clientName ? { clientName: selectedReport.clientName } : {}),
    });
  }, [selectedReport, activeFirm]);

  const activeFirmDataset = useMemo(() => {
    if (!selectedReport || selectedReport.scope !== "firm") return null;
    return buildFirmDataset(selectedReport.category, activeFirm, firmConfig.currency);
  }, [selectedReport, activeFirm, firmConfig.currency]);

  function handleExportTable(format: ReportFileFormat) {
    const headers = [
      "ID",
      "Audience",
      "Report",
      "Details",
      "Category",
      "Owner",
      "Period",
      "Format",
      "Summary",
    ];
    const rows = filteredReports.map((r) => [
      r.id,
      r.scope === "client" ? `Client (${r.clientName ?? r.clientId ?? ""})` : "Internal",
      r.title,
      r.subtitle,
      r.category,
      r.owner,
      r.date,
      r.fileFormat.toUpperCase(),
      r.amountOrMetric,
    ]);
    if (format === "csv") {
      exportToCsv(`${activeFirm}-reports-summary.csv`, headers, rows);
      notify(`Exported ${filteredReports.length} reports as CSV`);
    } else {
      exportToPdf(
        `${activeFirm}-reports-summary.pdf`,
        `Booker Ops (${firmConfig.shortRegion}) — Reports Index`,
        [`Rows: ${filteredReports.length}`, `Reporting Date: 07 Dec 2026`],
        headers,
        rows,
      );
      notify(`Exported ${filteredReports.length} reports as PDF`);
    }
  }

  function handleExportDetailedReport(report: ReportItem, format: ReportFileFormat) {
    const baseName = `${report.id.toLowerCase()}-${(report.clientName ?? report.category)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;

    if (report.scope === "client") {
      const model = buildClientComplianceReport({
        reportId: report.id,
        reportTitle: report.title,
        reportStatus: report.status,
        period: report.date,
        firm: activeFirm,
        ...(report.clientId ? { clientId: report.clientId } : {}),
        ...(report.clientName ? { clientName: report.clientName } : {}),
      });
      if (format === "csv") {
        const csvData = buildClientCsvDataset(model, DEFAULT_CLIENT_SECTIONS);
        exportToCsv(`${baseName}.csv`, csvData.headers, csvData.rows);
        notify(`Downloaded ${report.id} compliance report as CSV`);
      } else {
        exportClientCompliancePdf(`${baseName}.pdf`, model, DEFAULT_CLIENT_SECTIONS);
        notify(`Downloaded ${report.id} A4 Client Compliance Report as PDF`);
      }
      return;
    }

    const dataset = buildFirmDataset(report.category, activeFirm, firmConfig.currency);
    if (format === "csv") {
      exportToCsv(`${baseName}.csv`, dataset.headers, dataset.rows);
      notify(`Downloaded ${report.id} (${dataset.rows.length} rows) as CSV`);
    } else {
      exportToPdf(
        `${baseName}.pdf`,
        `${report.id} · ${report.title}`,
        [
          `Category: ${report.category} · Period: ${report.date} · Owner: ${report.owner}`,
          `Summary: ${dataset.summaryMetric} · Status: ${report.status} · Generated: 07 Dec 2026`,
        ],
        dataset.headers,
        dataset.rows,
      );
      notify(`Downloaded ${report.id} (${dataset.rows.length} rows) as PDF`);
    }
  }

  function handlePublishReport(report: ReportItem) {
    const summaryMetric =
      report.scope === "client"
        ? buildClientComplianceReport({
            reportId: report.id,
            reportTitle: report.title,
            reportStatus: report.status,
            period: report.date,
            firm: activeFirm,
            ...(report.clientId ? { clientId: report.clientId } : {}),
            ...(report.clientName ? { clientName: report.clientName } : {}),
          }).complianceStatus
        : buildFirmDataset(report.category, activeFirm, firmConfig.currency)
            .summaryMetric;

    const targetChannel = shareReportToChat({
      scope: report.scope,
      reportId: report.id,
      reportTitle: report.title,
      period: report.date,
      summaryMetric,
      format: report.fileFormat,
      ...(report.clientId ? { clientId: report.clientId } : {}),
      ...(report.clientName ? { clientName: report.clientName } : {}),
    });

    updateReport(report.id, {
      status: "Published",
      tone: "green",
      publishedChannel: targetChannel,
    });

    if (report.scope === "client") {
      notify(
        `Published ${report.id} (${report.fileFormat.toUpperCase()}) to ${report.clientName ?? "client"} & ${targetChannel}`,
      );
    } else {
      notify(
        `Shared ${report.id} (${report.fileFormat.toUpperCase()}) in ${targetChannel}`,
      );
    }
  }

  function openGenerateDialog() {
    const firstClient = clients[0];
    setGenScope("client");
    setGenClientId(firstClient?.id ?? "");
    const tpl = CLIENT_TEMPLATES[0];
    setGenTplId(tpl.id);
    setCustomTitle(tpl.defaultTitle(firstClient?.title ?? "Client"));
    setCustomPeriod(tpl.defaultPeriod());
    setCustomOwner(firstClient?.owner ?? firmConfig.owners[0] ?? "A. Khan");
    setGenFormat("pdf");
    setDownloadOnGenerate("preview");
    setGenerateOpen(true);
  }

  function handleScopeSwitch(nextScope: ReportScope) {
    setGenScope(nextScope);
    if (nextScope === "client") {
      const client = clients.find((c) => c.id === genClientId) ?? clients[0];
      setGenClientId(client?.id ?? "");
      const tpl = CLIENT_TEMPLATES[0];
      setGenTplId(tpl.id);
      setCustomTitle(tpl.defaultTitle(client?.title ?? "Client"));
      setCustomPeriod(tpl.defaultPeriod());
      if (client?.owner) setCustomOwner(client.owner);
    } else {
      const tpl = FIRM_TEMPLATES[0];
      setGenTplId(tpl.id);
      setCustomTitle(tpl.defaultTitle(activeFirm));
      setCustomPeriod(tpl.defaultPeriod(activeFirm));
    }
  }

  function handleTemplateChange(nextId: string) {
    setGenTplId(nextId);
    if (genScope === "client") {
      const client = clients.find((c) => c.id === genClientId) ?? clients[0];
      const tpl = CLIENT_TEMPLATES.find((t) => t.id === nextId);
      if (tpl) {
        setCustomTitle(tpl.defaultTitle(client?.title ?? "Client"));
        setCustomPeriod(tpl.defaultPeriod());
      }
    } else {
      const tpl = FIRM_TEMPLATES.find((t) => t.id === nextId);
      if (tpl) {
        setCustomTitle(tpl.defaultTitle(activeFirm));
        setCustomPeriod(tpl.defaultPeriod(activeFirm));
      }
    }
  }

  function handleClientPick(nextClientId: string) {
    setGenClientId(nextClientId);
    const client = clients.find((c) => c.id === nextClientId);
    const tpl = CLIENT_TEMPLATES.find((t) => t.id === genTplId) ?? CLIENT_TEMPLATES[0];
    if (client) {
      setCustomTitle(tpl.defaultTitle(client.title));
      setCustomOwner(client.owner);
    }
  }

  function handleGenerateSubmit() {
    const isClient = genScope === "client";
    const client = isClient
      ? (clients.find((c) => c.id === genClientId) ?? clients[0])
      : undefined;

    const category = isClient
      ? (CLIENT_TEMPLATES.find((t) => t.id === genTplId) ?? CLIENT_TEMPLATES[0]).category
      : (FIRM_TEMPLATES.find((t) => t.id === genTplId) ?? FIRM_TEMPLATES[0]).category;

    const prefix = activeFirm === "india" ? "IN-REP-" : "REP-";
    const id = `${prefix}${String(reports.length + 1).padStart(2, "0")}`;

    let subtitle: string;
    let summaryMetric: string;

    if (isClient) {
      const model = buildClientComplianceReport({
        reportId: id,
        reportTitle: customTitle.trim() || "Client Compliance Report",
        reportStatus: "Ready",
        period: customPeriod.trim() || "07 Dec 2026",
        firm: activeFirm,
        ...(client ? { clientId: client.id, clientName: client.title } : {}),
      });
      subtitle = `${model.clientId} · ${model.kpis.verifiedDocs} docs verified · ${model.kpis.thirdValue} ${model.kpis.thirdLabel.toLowerCase()}`;
      summaryMetric = model.complianceStatus;
    } else {
      const ds = buildFirmDataset(category, activeFirm, firmConfig.currency);
      subtitle = ds.subtitle;
      summaryMetric = ds.summaryMetric;
    }

    const created: ReportItem = {
      id,
      title: customTitle.trim() || `${category} Report`,
      subtitle,
      owner: customOwner,
      category,
      date: customPeriod.trim() || "07 Dec 2026",
      status: "Ready",
      tone: "green",
      amountOrMetric: summaryMetric,
      scope: genScope,
      fileFormat: genFormat,
      ...(client ? { clientId: client.id, clientName: client.title } : {}),
    };

    setReportsByFirm((prev) => ({
      ...prev,
      [activeFirm]: [created, ...prev[activeFirm]],
    }));
    setGenerateOpen(false);
    setSelectedReport(created);

    if (downloadOnGenerate === "download") {
      handleExportDetailedReport(created, genFormat);
    } else {
      notify(`Generated ${id} (${genFormat.toUpperCase()})`);
    }
  }

  return (
    <main>
      <PageHeader
        actions={
          <>
            <Button leadingIcon="download" onClick={() => handleExportTable("csv")}>
              Export CSV
            </Button>
            <Button leadingIcon="download" onClick={() => handleExportTable("pdf")}>
              Export PDF
            </Button>
            <Button leadingIcon="plus" onClick={openGenerateDialog} variant="primary">
              Generate report
            </Button>
          </>
        }
        description="Executive client compliance packs and internal management registers with absolute dates, risk checks and PDF / CSV output."
        title="Reports & Exports"
      />

      <KpiRow
        metrics={[
          {
            label: "Won pipeline",
            value: formatCompactCurrency(wonTotal, firmConfig.currency),
            detail: `${leads.filter((l) => l.stage === "Won").length} won deals`,
            icon: "chart",
            tone: "green",
            active: categoryFilter === "Sales Analytics",
            onClick: () =>
              setCategoryFilter((prev) =>
                prev === "Sales Analytics" ? "all" : "Sales Analytics",
              ),
          },
          {
            label: "On-time SLA",
            value: slaRate,
            detail: `${overdueWorkCount} overdue items`,
            icon: "check",
            tone: "blue",
            active: categoryFilter === "SLA Governance",
            onClick: () =>
              setCategoryFilter((prev) =>
                prev === "SLA Governance" ? "all" : "SLA Governance",
              ),
          },
          {
            label: "Flagged KYC",
            value: String(flaggedDocsCount),
            detail: "Expiring or expired",
            icon: "file",
            tone: "amber",
            active: categoryFilter === "Compliance",
            onClick: () =>
              setCategoryFilter((prev) => (prev === "Compliance" ? "all" : "Compliance")),
          },
          {
            label: "Generated reports",
            value: String(reports.length),
            detail: `${reports.filter((r) => r.scope === "client").length} client · ${publishedCount} published`,
            icon: "calendar",
            tone: "violet",
            active: activeTab === "published",
            onClick: () =>
              setActiveTab((prev) => (prev === "published" ? "all" : "published")),
          },
        ]}
      />

      <Card>
        <CardHeader>
          <div>
            <div className="bo-panel-title">Client &amp; Management Reports</div>
            <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
              Click any report to inspect summary, choose PDF or CSV format, and download
              or publish
            </div>
          </div>
          <div
            style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}
          >
            <Select
              aria-label="Filter by category"
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ width: 165, minHeight: 34 }}
              value={categoryFilter}
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by period"
              onChange={(e) => setPeriodFilter(e.target.value)}
              style={{ width: 145, minHeight: 34 }}
              value={periodFilter}
            >
              <option value="all">All periods</option>
              {periods.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
            <Input
              aria-label="Search reports"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search report, client or owner..."
              style={{ width: 220, minHeight: 34 }}
              value={query}
            />
          </div>
        </CardHeader>

        <div style={{ padding: "0 16px" }}>
          <Tabs
            items={[
              { label: "All reports", value: "all", count: reports.length },
              {
                label: "Client reports",
                value: "client",
                count: reports.filter((r) => r.scope === "client").length,
              },
              {
                label: "Internal",
                value: "firm",
                count: reports.filter((r) => r.scope === "firm").length,
              },
              {
                label: "Published",
                value: "published",
                count: publishedCount,
              },
            ]}
            onChange={setActiveTab}
            value={activeTab}
          />
        </div>

        <div className="bo-table-wrap">
          <table className="bo-table">
            <thead>
              <tr>
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("title")}
                    type="button"
                  >
                    Report{sortKey === "title" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th>Audience</th>
                <th>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("category")}
                    type="button"
                  >
                    Category
                    {sortKey === "category" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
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
                    onClick={() => toggleSort("date")}
                    type="button"
                  >
                    Period{sortKey === "date" ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
                <th style={{ textAlign: "right" }}>
                  <button
                    className="bo-th-sort"
                    onClick={() => toggleSort("amountOrMetric")}
                    style={{ marginLeft: "auto" }}
                    type="button"
                  >
                    Compliance / Summary
                    {sortKey === "amountOrMetric"
                      ? sortDir === "asc"
                        ? " ↑"
                        : " ↓"
                      : ""}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports
                  .slice(
                    (Math.min(
                      reportsPage,
                      Math.max(1, Math.ceil(filteredReports.length / reportsPageSize)),
                    ) -
                      1) *
                      reportsPageSize,
                    Math.min(
                      reportsPage,
                      Math.max(1, Math.ceil(filteredReports.length / reportsPageSize)),
                    ) * reportsPageSize,
                  )
                  .map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedReport(row)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <div>
                        <strong>{row.title}</strong>
                        <div className="bo-muted" style={{ fontSize: 11, marginTop: 2 }}>
                          <span style={{ whiteSpace: "nowrap" }}>{row.id}</span> ·{" "}
                          {row.subtitle}
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={row.scope === "client" ? "blue" : "neutral"}>
                        {row.scope === "client"
                          ? `Client · ${row.clientId ?? "Portal"}`
                          : "Internal"}
                      </Badge>
                    </td>
                    <td>
                      <span className="bo-cat-pill">{row.category}</span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <OwnerCellButton
                        editable
                        onClick={() => setAssigningReport(row)}
                        owner={row.owner}
                      />
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>{row.date}</td>
                    <td style={{ textAlign: "right" }}>
                      <strong>{row.amountOrMetric}</strong>
                      <div className="bo-muted" style={{ fontSize: 10.5 }}>
                        {row.fileFormat.toUpperCase()}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      description="Try clearing your search or switching audience, category or status filters."
                      icon="search"
                      title="No matching reports"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <TablePaginationFooter
          onPageChange={setReportsPage}
          page={reportsPage}
          pageSize={reportsPageSize}
          totalItems={filteredReports.length}
        />
      </Card>

      <AssignOwnerDialog
        currentOwner={assigningReport?.owner ?? firmConfig.owners[0] ?? "A. Khan"}
        key={assigningReport ? `assign-rpt-${assigningReport.id}` : "assign-rpt-closed"}
        onClose={() => setAssigningReport(null)}
        onConfirm={(nextOwner) => {
          if (!assigningReport) return;
          updateReport(assigningReport.id, { owner: nextOwner });
          notify(`Reassigned ${assigningReport.id} to ${nextOwner}`);
        }}
        open={assigningReport !== null}
        owners={firmConfig.owners}
        recordLabel={assigningReport ? `${assigningReport.id} · ${assigningReport.title}` : ""}
      />

      <Drawer
        footer={
          selectedReport ? (
            <>
              <Button
                leadingIcon="download"
                onClick={() =>
                  handleExportDetailedReport(selectedReport, selectedReport.fileFormat)
                }
                variant="secondary"
              >
                Download detailed report
              </Button>
              <Button
                onClick={() => {
                  if (selectedReport.status !== "Published") {
                    handlePublishReport(selectedReport);
                  } else {
                    setSelectedReport(null);
                  }
                }}
                variant="primary"
              >
                {selectedReport.status === "Published"
                  ? "Done"
                  : "Publish detailed report"}
              </Button>
            </>
          ) : null
        }
        onClose={() => setSelectedReport(null)}
        open={selectedReport !== null}
        title={selectedReport ? `${selectedReport.id} · ${selectedReport.title}` : ""}
      >
        {selectedReport ? (
          <div style={{ display: "grid", gap: 14 }}>
            <Card>
              <CardBody style={{ display: "grid", gap: 8 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <Badge tone={selectedReport.scope === "client" ? "blue" : "neutral"}>
                    {selectedReport.scope === "client"
                      ? `Client · ${selectedReport.clientName}`
                      : "Internal"}
                  </Badge>
                  <span className="bo-muted" style={{ fontSize: 11.5 }}>
                    Period: {selectedReport.date}
                  </span>
                </div>
                <div style={{ fontSize: 12.5 }}>{selectedReport.subtitle}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    paddingTop: 8,
                    borderTop: "1px solid var(--bo-border)",
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span className="bo-muted">Category</span>
                    <div>
                      <strong>{selectedReport.category}</strong>
                    </div>
                  </div>
                  <div>
                    <span className="bo-muted">
                      {selectedReport.scope === "client"
                        ? "Compliance Status"
                        : "Summary Metric"}
                    </span>
                    <div>
                      <strong>{selectedReport.amountOrMetric}</strong>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <div className="bo-grid bo-grid-2">
              <Field label="Report Format">
                <Select
                  onChange={(e) =>
                    updateReport(selectedReport.id, {
                      fileFormat: e.target.value as ReportFileFormat,
                    })
                  }
                  value={selectedReport.fileFormat}
                >
                  <option value="pdf">PDF (.pdf)</option>
                  <option value="csv">CSV (.csv)</option>
                </Select>
              </Field>
              <Field label="Report Owner">
                <Select
                  onChange={(e) => {
                    updateReport(selectedReport.id, { owner: e.target.value });
                    notify(`Assigned ${selectedReport.id} to ${e.target.value}`);
                  }}
                  value={selectedReport.owner}
                >
                  {Array.from(new Set([...firmConfig.owners, selectedReport.owner])).map(
                    (owner) => (
                      <option key={owner} value={owner}>
                        {owner}
                      </option>
                    ),
                  )}
                </Select>
              </Field>
            </div>

            {selectedReport.publishedChannel ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 12px",
                  borderRadius: "var(--bo-radius-md)",
                  border: "1px solid var(--bo-border)",
                  background: "var(--bo-panel)",
                  fontSize: 12,
                }}
              >
                <span>
                  Published ({selectedReport.fileFormat.toUpperCase()}) in{" "}
                  <strong>{selectedReport.publishedChannel}</strong>
                </span>
                <Link
                  href="/messages"
                  style={{
                    color: "var(--bo-blue)",
                    fontWeight: 600,
                    fontSize: 12,
                  }}
                >
                  Open in Messages →
                </Link>
              </div>
            ) : null}

            {selectedReport.scope === "client" && activeClientModel ? (
              <Card>
                <CardHeader>
                  <div>
                    <div className="bo-panel-title">Report Summary</div>
                    <div className="bo-muted" style={{ fontSize: 11, marginTop: 2 }}>
                      Full multi-page breakdown (executive summary, checklists &amp;
                      actions) is included in the downloaded{" "}
                      {selectedReport.fileFormat.toUpperCase()} file.
                    </div>
                  </div>
                </CardHeader>
                <div className="bo-table-wrap">
                  <table className="bo-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Due / Deadline</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeClientModel.documents.map((doc) => (
                        <tr key={doc.document}>
                          <td>
                            <strong>{doc.document}</strong>
                            <div className="bo-muted" style={{ fontSize: 11 }}>
                              {doc.requirement} · {doc.availability}
                            </div>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>{doc.expiry}</td>
                          <td>
                            <StatusLabel value={doc.verification} />
                          </td>
                        </tr>
                      ))}
                      {activeClientModel.workCards.map((wc, idx) => (
                        <tr key={`${wc.reference}-${idx}`}>
                          <td>
                            <strong>{wc.title}</strong>
                            <div className="bo-muted" style={{ fontSize: 11 }}>
                              {wc.reference} · {wc.pct}% ({wc.completedSteps}/
                              {wc.totalSteps} steps)
                            </div>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>{wc.dueDate}</td>
                          <td>
                            <StatusLabel value={wc.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ) : activeFirmDataset ? (
              <Card>
                <CardHeader>
                  <span className="bo-panel-title">
                    Internal Register ({activeFirmDataset.rows.length} rows)
                  </span>
                </CardHeader>
                <div className="bo-table-wrap">
                  <table className="bo-table">
                    <thead>
                      <tr>
                        {activeFirmDataset.headers.map((header) => (
                          <th key={header}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeFirmDataset.rows.map((cells, idx) => (
                        <tr key={idx}>
                          {cells.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              style={cellIdx === 0 ? { whiteSpace: "nowrap" } : undefined}
                            >
                              {cellIdx === 0 ? <strong>{cell}</strong> : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ) : null}
          </div>
        ) : null}
      </Drawer>

      <Dialog
        description="Client reports generate executive 2-page A4 compliance packs; internal reports compile firm operational registers."
        footer={
          <>
            <Button onClick={() => setGenerateOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button
              disabled={!customTitle.trim()}
              onClick={handleGenerateSubmit}
              variant="primary"
            >
              {downloadOnGenerate === "download"
                ? `Generate & download ${genFormat.toUpperCase()}`
                : "Generate report"}
            </Button>
          </>
        }
        onClose={() => setGenerateOpen(false)}
        open={generateOpen}
        title="Generate report"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Audience & Scope">
            <Select
              onChange={(e) => handleScopeSwitch(e.target.value as ReportScope)}
              value={genScope}
            >
              <option value="client">
                Client Compliance Report (Client-facing A4 pack &amp; Group Chat)
              </option>
              <option value="firm">Firm Report (Internal Management Register)</option>
            </Select>
          </Field>

          {genScope === "client" ? (
            <Field label="Client (Name · ID)">
              <Select
                onChange={(e) => handleClientPick(e.target.value)}
                value={genClientId}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} · {c.id}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          <Field label="Report Template">
            <Select
              onChange={(e) => handleTemplateChange(e.target.value)}
              value={genTplId}
            >
              {genScope === "client"
                ? CLIENT_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.category}
                    </option>
                  ))
                : FIRM_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.category} · {tpl.defaultTitle(activeFirm)}
                    </option>
                  ))}
            </Select>
          </Field>

          <Field label="Report Title">
            <Input
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Enter report title..."
              value={customTitle}
            />
          </Field>

          <div className="bo-grid bo-grid-2">
            <Field label="Reporting Period">
              <Select
                onChange={(e) => setCustomPeriod(e.target.value)}
                value={customPeriod}
              >
                <option value="07 Dec 2026">07 Dec 2026</option>
                <option value="Dec 2026">Dec 2026</option>
                <option value="Last 30 days">Last 30 days</option>
                <option value={activeFirm === "india" ? "Q3 FY26" : "Q4 2026"}>
                  {activeFirm === "india" ? "Q3 FY26" : "Q4 2026"}
                </option>
                <option value="Dec 2026 - Nov 2027">Dec 2026 - Nov 2027</option>
              </Select>
            </Field>
            <Field label="Assigned Owner">
              <Select
                onChange={(e) => setCustomOwner(e.target.value)}
                value={customOwner}
              >
                {firmConfig.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="bo-grid bo-grid-2">
            <Field label="Publish / Export Format">
              <Select
                onChange={(e) => setGenFormat(e.target.value as ReportFileFormat)}
                value={genFormat}
              >
                <option value="pdf">PDF (.pdf)</option>
                <option value="csv">CSV (.csv)</option>
              </Select>
            </Field>
            <Field label="After Generating">
              <Select
                onChange={(e) =>
                  setDownloadOnGenerate(e.target.value as "preview" | "download")
                }
                value={downloadOnGenerate}
              >
                <option value="preview">Open structured preview</option>
                <option value="download">Download file immediately</option>
              </Select>
            </Field>
          </div>
        </div>
      </Dialog>
    </main>
  );
}
