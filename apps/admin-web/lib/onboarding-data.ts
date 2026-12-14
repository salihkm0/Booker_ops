import type { FirmId } from "./firm-data";

export type OnboardingStepStatus = "Done" | "Active" | "Pending" | "Blocked";
export type OnboardingStepTag = "Internal" | "Client input" | "Mandatory";

export type ServiceOnboardingStep = {
  id: string;
  title: string;
  status: OnboardingStepStatus;
  tag: OnboardingStepTag;
  custom?: boolean;
};

export type OnboardingDocItem = {
  id: string;
  documentName: string;
  mandatory: boolean;
  status: "Pending" | "Received" | "Verified" | "Rejected";
  expiryDate?: string;
};

export type OnboardingServiceBlueprint = {
  id: string;
  name: string;
  department: string;
  frequency: string;
  slaDays: number;
  feeLabel: string;
  requiredDocs: Array<{ documentName: string; mandatory: boolean }>;
  defaultSteps: Array<{
    title: string;
    tag: OnboardingStepTag;
  }>;
};

export type ClientServiceOnboarding = {
  serviceId: string;
  serviceName: string;
  department: string;
  slaDays: number;
  steps: ServiceOnboardingStep[];
};

export type OnboardingRecordStatus =
  "In progress" | "Almost ready" | "Blocked" | "Ready for work" | "Completed";

export type OnboardingClientRecord = {
  id: string;
  clientName: string;
  customerId: string;
  leadRef?: string;
  owner: string;
  reviewer: string;
  targetGoLive: string;
  holdWorkTickets: boolean;
  status: OnboardingRecordStatus;
  services: ClientServiceOnboarding[];
  docs: OnboardingDocItem[];
};

export const UAE_SERVICE_BLUEPRINTS: OnboardingServiceBlueprint[] = [
  {
    id: "uae-bookkeeping",
    name: "Monthly Bookkeeping & Bank Close",
    department: "Accounting",
    frequency: "Monthly",
    slaDays: 7,
    feeLabel: "AED 3,500/mo",
    requiredDocs: [
      { documentName: "Trade License (DED / Freezone)", mandatory: true },
      { documentName: "Signed Engagement Letter", mandatory: true },
      { documentName: "Opening Trial Balance (Excel / Xero)", mandatory: true },
    ],
    defaultSteps: [
      {
        title: "Verify DED / Freezone Trade License & corporate profile",
        tag: "Mandatory",
      },
      { title: "Collect signed bookkeeping Engagement Letter", tag: "Client input" },
      {
        title: "Obtain prior-year closing trial balance & chart of accounts",
        tag: "Client input",
      },
      {
        title: "Connect corporate bank feeds (ENBD / Mashreq / Wio)",
        tag: "Client input",
      },
      {
        title: "Configure POS & Stripe merchant settlement clearing rules",
        tag: "Internal",
      },
      { title: "Map income, COGS, payroll & expense ledger categories", tag: "Internal" },
      { title: "Import opening vendor & customer sub-ledger balances", tag: "Internal" },
      { title: "Complete opening balance tie-out & lock base period", tag: "Mandatory" },
    ],
  },
  {
    id: "uae-vat",
    name: "UAE VAT Quarterly Return (FTA)",
    department: "Tax",
    frequency: "Quarterly",
    slaDays: 10,
    feeLabel: "AED 4,800/qtr",
    requiredDocs: [
      { documentName: "FTA TRN Certificate", mandatory: true },
      { documentName: "EmaraTax Agent Delegation Confirmation", mandatory: true },
      { documentName: "Previous Filed VAT 201 Returns", mandatory: false },
    ],
    defaultSteps: [
      { title: "Verify FTA Tax Registration Number (TRN) certificate", tag: "Mandatory" },
      {
        title: "Accept tax agent delegation inside EmaraTax portal",
        tag: "Client input",
      },
      {
        title: "Validate supplier TRNs & standard/zero-rated tax codes",
        tag: "Internal",
      },
      { title: "Configure reverse-charge (RCM) & GCC import rules", tag: "Internal" },
      {
        title: "Import customs BOE codes & port exemption certificates",
        tag: "Client input",
      },
      {
        title: "Reconcile prior VAT 201 carried-forward credit balance",
        tag: "Internal",
      },
      {
        title: "Obtain client authorization on quarterly VAT sign-off gate",
        tag: "Client input",
      },
    ],
  },
  {
    id: "uae-ct",
    name: "Annual Corporate Tax Filing",
    department: "Tax",
    frequency: "Yearly",
    slaDays: 14,
    feeLabel: "AED 9,500/yr",
    requiredDocs: [
      { documentName: "Corporate Tax Registration Certificate", mandatory: true },
      { documentName: "MOA & Share Certificate", mandatory: true },
      { documentName: "Freezone Qualifying Activity Letter", mandatory: false },
    ],
    defaultSteps: [
      {
        title: "Verify FTA Corporate Tax registration & effective tax period",
        tag: "Mandatory",
      },
      {
        title: "Assess Mainland vs Qualifying Freezone Person (QFZP) status",
        tag: "Mandatory",
      },
      {
        title: "Collect MOA, share register & group ownership tree",
        tag: "Client input",
      },
      {
        title: "Map non-deductible expenses & Small Business Relief rules",
        tag: "Internal",
      },
      {
        title: "Screen related-party balances for transfer pricing threshold",
        tag: "Internal",
      },
      {
        title: "Lock fiscal year calendar & partner tax sign-off schedule",
        tag: "Internal",
      },
    ],
  },
  {
    id: "uae-audit",
    name: "Statutory Audit Setup",
    department: "Audit",
    frequency: "Yearly",
    slaDays: 15,
    feeLabel: "AED 18,000/yr",
    requiredDocs: [
      { documentName: "Certificate of Incorporation", mandatory: true },
      { documentName: "Signed Audit Engagement Letter", mandatory: true },
      { documentName: "MOA & Board Resolution", mandatory: true },
      { documentName: "Shareholder Passport & Emirates ID Copies", mandatory: true },
    ],
    defaultSteps: [
      {
        title: "Verify Certificate of Incorporation & commercial registry",
        tag: "Mandatory",
      },
      { title: "Collect signed Statutory Audit Engagement Letter", tag: "Mandatory" },
      {
        title: "Review Memorandum of Association (MOA) & share capital",
        tag: "Client input",
      },
      { title: "Complete AML/KYC screening on Shareholders & UBOs", tag: "Mandatory" },
      { title: "Collect Shareholder Passport & Emirates ID copies", tag: "Client input" },
      {
        title: "Obtain prior-year audited financials & fixed asset register",
        tag: "Client input",
      },
      { title: "Issue bank balance confirmation request letters", tag: "Internal" },
      { title: "Assign Lead Auditor & Partner Reviewer for kickoff", tag: "Internal" },
    ],
  },
  {
    id: "uae-payroll",
    name: "WPS Payroll Run",
    department: "Payroll",
    frequency: "Monthly",
    slaDays: 5,
    feeLabel: "AED 2,200/mo",
    requiredDocs: [
      { documentName: "MOHRE / Freezone Establishment Card", mandatory: true },
      { documentName: "Active Employee Census & IBAN Master", mandatory: true },
    ],
    defaultSteps: [
      {
        title: "Verify MOHRE / Freezone Establishment Card & employer ID",
        tag: "Mandatory",
      },
      {
        title: "Collect employee census, labour cards & salary IBANs",
        tag: "Client input",
      },
      {
        title: "Configure WPS SIF bank export & gratuity accrual rules",
        tag: "Internal",
      },
      { title: "Test sandbox SIF file with clearing bank routing code", tag: "Internal" },
      {
        title: "Set monthly cut-off calendar & partner approval threshold",
        tag: "Client input",
      },
    ],
  },
];

export const INDIA_SERVICE_BLUEPRINTS: OnboardingServiceBlueprint[] = [
  {
    id: "in-bookkeeping",
    name: "Monthly Tally / Zoho Books Close",
    department: "Accounting",
    frequency: "Monthly",
    slaDays: 7,
    feeLabel: "INR 42,000/mo",
    requiredDocs: [
      { documentName: "Certificate of Incorporation & PAN", mandatory: true },
      { documentName: "TAN Allotment Letter", mandatory: true },
      { documentName: "Opening Trial Balance (Tally XML / Zoho)", mandatory: true },
    ],
    defaultSteps: [
      {
        title: "Verify Certificate of Incorporation, PAN & TAN Allotment",
        tag: "Mandatory",
      },
      {
        title: "Collect signed Accounting Retainer Engagement Letter",
        tag: "Client input",
      },
      {
        title: "Import opening Trial Balance from Tally XML / Zoho Books",
        tag: "Client input",
      },
      { title: "Connect HDFC / ICICI / SBI corporate bank feeds", tag: "Client input" },
      {
        title: "Configure TDS sections (194C / 194J / 194I) vendor mapping",
        tag: "Internal",
      },
      {
        title: "Reconcile opening MSME creditor & debtor aging balances",
        tag: "Internal",
      },
      {
        title: "Lock monthly MIS reporting pack & CA Manager review gate",
        tag: "Mandatory",
      },
    ],
  },
  {
    id: "in-gst",
    name: "GSTR-1 & GSTR-3B Monthly Return",
    department: "GST & Indirect Tax",
    frequency: "Monthly",
    slaDays: 10,
    feeLabel: "INR 35,000/mo",
    requiredDocs: [
      { documentName: "GST REG-06 Certificate", mandatory: true },
      { documentName: "Export LUT / IEC Certificate", mandatory: false },
    ],
    defaultSteps: [
      {
        title: "Verify GST REG-06 registration across all state GSTINs",
        tag: "Mandatory",
      },
      {
        title: "Validate Export LUT & IEC registration certificates",
        tag: "Client input",
      },
      {
        title: "Enable GST portal GSP / API OTP reconciliation access",
        tag: "Client input",
      },
      { title: "Map HSN/SAC tax rates & e-Way Bill invoice prefixes", tag: "Internal" },
      { title: "Set ITC vs GSTR-2B mismatch tolerance threshold", tag: "Internal" },
      { title: "Configure PMT-06 challan client sign-off gate", tag: "Client input" },
    ],
  },
  {
    id: "in-tds",
    name: "TDS 24Q / 26Q Quarterly Compliance",
    department: "Direct Tax",
    frequency: "Quarterly",
    slaDays: 9,
    feeLabel: "INR 28,000/qtr",
    requiredDocs: [
      { documentName: "TRACES Portal Login & DSC Token", mandatory: true },
      { documentName: "Prior Quarter Conso File & Form 26AS", mandatory: true },
    ],
    defaultSteps: [
      {
        title: "Verify TAN active status & TRACES deductor credentials",
        tag: "Mandatory",
      },
      {
        title: "Download prior-quarter Conso file & pending defaults notice",
        tag: "Internal",
      },
      {
        title: "Verify lower-deduction (Section 197) vendor certificates",
        tag: "Client input",
      },
      { title: "Configure monthly Form 281 challan due-date alerts", tag: "Internal" },
      {
        title: "Verify Director DSC token validity for Form 16/16A signing",
        tag: "Client input",
      },
    ],
  },
  {
    id: "in-audit",
    name: "Annual Statutory Tax Audit (3CD / ITR-6)",
    department: "Audit & Assurance",
    frequency: "Yearly",
    slaDays: 15,
    feeLabel: "INR 1.45L/yr",
    requiredDocs: [
      { documentName: "MOA & AOA / LLP Agreement", mandatory: true },
      { documentName: "Board Resolution for Authorized Signatory", mandatory: true },
      { documentName: "Director DSC & Aadhaar/PAN KYC", mandatory: true },
      { documentName: "Previous Year ITR & Form 3CD Audit Report", mandatory: true },
    ],
    defaultSteps: [
      { title: "Verify COI, MOA / AOA & MCA Master Data filings", tag: "Mandatory" },
      {
        title: "Collect signed Statutory & Tax Audit Engagement Letter",
        tag: "Mandatory",
      },
      { title: "Obtain Board Resolution for Authorized Signatory", tag: "Client input" },
      { title: "Verify Director DSC & Aadhaar/PAN KYC credentials", tag: "Mandatory" },
      {
        title: "Collect previous year ITR-6 & Form 3CD Audit Report",
        tag: "Client input",
      },
      {
        title: "Configure Section 43B(h) MSME & 40A(ia) audit workpapers",
        tag: "Internal",
      },
      { title: "Assign CA Partner Reviewer & UDIN filing calendar", tag: "Internal" },
    ],
  },
  {
    id: "in-payroll",
    name: "EPF / ESI Payroll Filing",
    department: "Payroll",
    frequency: "Monthly",
    slaDays: 5,
    feeLabel: "INR 18,000/mo",
    requiredDocs: [
      { documentName: "PF & ESIC Establishment Code Letters", mandatory: true },
      { documentName: "Employee UAN & IP Master Sheet", mandatory: true },
    ],
    defaultSteps: [
      {
        title: "Verify EPFO & ESIC employer registration & digital signature",
        tag: "Mandatory",
      },
      {
        title: "Import active employee UAN, Aadhaar & IP master sheet",
        tag: "Client input",
      },
      { title: "Verify salary breakup (Basic + DA vs PF wage ceiling)", tag: "Internal" },
      {
        title: "Configure monthly ECR challan cut-off & client sign-off",
        tag: "Client input",
      },
    ],
  },
];

export function getServiceBlueprints(firm: FirmId): OnboardingServiceBlueprint[] {
  return firm === "india" ? INDIA_SERVICE_BLUEPRINTS : UAE_SERVICE_BLUEPRINTS;
}

export function instantiateServiceOnboarding(
  blueprint: OnboardingServiceBlueprint,
  idPrefix: string,
  doneCount = 0,
  blockedIndex = -1,
): ClientServiceOnboarding {
  return {
    serviceId: blueprint.id,
    serviceName: blueprint.name,
    department: blueprint.department,
    slaDays: blueprint.slaDays,
    steps: blueprint.defaultSteps.map((s, idx) => ({
      id: `${idPrefix}-${blueprint.id}-s${idx + 1}`,
      title: s.title,
      tag: s.tag,
      status:
        idx === blockedIndex
          ? "Blocked"
          : idx < doneCount
            ? "Done"
            : idx === doneCount
              ? "Active"
              : "Pending",
    })),
  };
}

export function deriveDocsForServices(
  blueprints: OnboardingServiceBlueprint[],
  idPrefix: string,
): OnboardingDocItem[] {
  const seen = new Set<string>();
  const docs: OnboardingDocItem[] = [];
  blueprints.forEach((bp) => {
    bp.requiredDocs.forEach((doc) => {
      if (seen.has(doc.documentName)) return;
      seen.add(doc.documentName);
      docs.push({
        id: `${idPrefix}-doc-${docs.length + 1}`,
        documentName: doc.documentName,
        mandatory: doc.mandatory,
        status: "Pending",
      });
    });
  });
  return docs;
}

export function computeRecordProgress(record: OnboardingClientRecord) {
  const allSteps = record.services.flatMap((s) => s.steps);
  const doneSteps = allSteps.filter((s) => s.status === "Done").length;
  const blockedSteps = allSteps.filter((s) => s.status === "Blocked").length;
  const pendingClientSteps = allSteps.filter(
    (s) => s.status !== "Done" && s.tag === "Client input",
  ).length;
  const totalSteps = allSteps.length;
  const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

  const verifiedDocs = record.docs.filter((d) => d.status === "Verified").length;
  const totalDocs = record.docs.length;
  const mandatoryPendingDocs = record.docs.filter(
    (d) => d.mandatory && d.status !== "Verified",
  ).length;

  return {
    doneSteps,
    totalSteps,
    blockedSteps,
    pendingClientSteps,
    pct,
    verifiedDocs,
    totalDocs,
    mandatoryPendingDocs,
  };
}

export function formatOnboardingDate(value: string): string {
  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!isoMatch) return value;
  const date = new Date(
    Number(isoMatch[1]),
    Number(isoMatch[2]) - 1,
    Number(isoMatch[3]),
  );
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function deriveRecordStatus(
  record: OnboardingClientRecord,
): OnboardingRecordStatus {
  if (record.status === "Completed") return "Completed";
  const { pct, blockedSteps, mandatoryPendingDocs } = computeRecordProgress(record);
  if (blockedSteps > 0) return "Blocked";
  if (pct === 100 && mandatoryPendingDocs === 0) return "Ready for work";
  if (pct >= 70) return "Almost ready";
  return "In progress";
}

export const UAE_ONBOARDING_RECORDS: OnboardingClientRecord[] = [
  {
    id: "ONB-204",
    clientName: "Noor Interiors Studio",
    customerId: "CUST-1140",
    leadRef: "LD-9038",
    owner: "L. Nasser",
    reviewer: "A. Khan",
    targetGoLive: "2026-12-18",
    holdWorkTickets: true,
    status: "Almost ready",
    services: [
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[0]!, "onb204", 7),
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[1]!, "onb204", 5),
    ],
    docs: [
      {
        id: "d-204-1",
        documentName: "Trade License (DED)",
        mandatory: true,
        status: "Verified",
        expiryDate: "16/12/2027",
      },
      {
        id: "d-204-2",
        documentName: "Signed Engagement Letter",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-204-3",
        documentName: "FTA TRN Certificate",
        mandatory: true,
        status: "Verified",
        expiryDate: "30/11/2028",
      },
      {
        id: "d-204-4",
        documentName: "Opening Trial Balance (Excel)",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-204-5",
        documentName: "Second Shareholder Emirates ID",
        mandatory: true,
        status: "Pending",
        expiryDate: "22/08/2028",
      },
    ],
  },
  {
    id: "ONB-203",
    clientName: "Bluewave Marine Services",
    customerId: "CUST-1139",
    leadRef: "LD-9034",
    owner: "O. Haddad",
    reviewer: "Maya Okafor",
    targetGoLive: "2026-12-22",
    holdWorkTickets: true,
    status: "Blocked",
    services: [
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[3]!, "onb203", 3, 4),
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[4]!, "onb203", 2),
    ],
    docs: [
      {
        id: "d-203-1",
        documentName: "Certificate of Incorporation",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-203-2",
        documentName: "Signed Audit Engagement Letter",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-203-3",
        documentName: "MOA & Board Resolution",
        mandatory: true,
        status: "Received",
      },
      {
        id: "d-203-4",
        documentName: "Shareholder Passport Copies",
        mandatory: true,
        status: "Pending",
      },
      {
        id: "d-203-5",
        documentName: "MOHRE Establishment Card",
        mandatory: true,
        status: "Pending",
      },
    ],
  },
  {
    id: "ONB-202",
    clientName: "Sands & Co. Contracting LLC",
    customerId: "CUST-1138",
    leadRef: "LD-9029",
    owner: "S. Joseph",
    reviewer: "A. Khan",
    targetGoLive: "2026-12-12",
    holdWorkTickets: true,
    status: "Ready for work",
    services: [
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[2]!, "onb202", 6),
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[0]!, "onb202", 8),
    ],
    docs: [
      {
        id: "d-202-1",
        documentName: "Trade License (DED)",
        mandatory: true,
        status: "Verified",
        expiryDate: "11/04/2027",
      },
      {
        id: "d-202-2",
        documentName: "Corporate Tax Registration Certificate",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-202-3",
        documentName: "MOA & Share Certificate",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-202-4",
        documentName: "Opening Trial Balance (Excel)",
        mandatory: true,
        status: "Verified",
      },
    ],
  },
  {
    id: "ONB-201",
    clientName: "Crescent Hospitality Group",
    customerId: "CUST-1135",
    leadRef: "LD-9021",
    owner: "M. Ali",
    reviewer: "R. Mehta",
    targetGoLive: "2026-12-24",
    holdWorkTickets: true,
    status: "In progress",
    services: [
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[0]!, "onb201", 4),
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[1]!, "onb201", 3),
      instantiateServiceOnboarding(UAE_SERVICE_BLUEPRINTS[4]!, "onb201", 1),
    ],
    docs: [
      {
        id: "d-201-1",
        documentName: "Trade License (DED)",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-201-2",
        documentName: "FTA TRN Certificate",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "d-201-3",
        documentName: "EmaraTax Agent Delegation Confirmation",
        mandatory: true,
        status: "Received",
      },
      {
        id: "d-201-4",
        documentName: "Active Employee Census & IBAN Master",
        mandatory: true,
        status: "Pending",
      },
    ],
  },
];

export const INDIA_ONBOARDING_RECORDS: OnboardingClientRecord[] = [
  {
    id: "IN-ONB-304",
    clientName: "Sahyadri Auto Components Pvt Ltd",
    customerId: "CUST-2140",
    leadRef: "LD-8038",
    owner: "N. Kulkarni",
    reviewer: "P. Sharma",
    targetGoLive: "2026-12-19",
    holdWorkTickets: true,
    status: "Almost ready",
    services: [
      instantiateServiceOnboarding(INDIA_SERVICE_BLUEPRINTS[0]!, "inonb304", 6),
      instantiateServiceOnboarding(INDIA_SERVICE_BLUEPRINTS[1]!, "inonb304", 5),
    ],
    docs: [
      {
        id: "in-d-304-1",
        documentName: "Certificate of Incorporation & PAN",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "in-d-304-2",
        documentName: "GST REG-06 Certificate",
        mandatory: true,
        status: "Verified",
        expiryDate: "30/11/2028",
      },
      {
        id: "in-d-304-3",
        documentName: "TAN Allotment Letter",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "in-d-304-4",
        documentName: "Opening Trial Balance (Tally XML)",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "in-d-304-5",
        documentName: "Director DSC & Aadhaar/PAN KYC",
        mandatory: true,
        status: "Pending",
        expiryDate: "15/08/2027",
      },
    ],
  },
  {
    id: "IN-ONB-303",
    clientName: "Indus Cloud Logistics Pvt Ltd",
    customerId: "CUST-2139",
    leadRef: "LD-8034",
    owner: "K. Mehra",
    reviewer: "Priya Nair",
    targetGoLive: "2026-12-23",
    holdWorkTickets: true,
    status: "Blocked",
    services: [
      instantiateServiceOnboarding(INDIA_SERVICE_BLUEPRINTS[3]!, "inonb303", 2, 3),
      instantiateServiceOnboarding(INDIA_SERVICE_BLUEPRINTS[2]!, "inonb303", 2),
    ],
    docs: [
      {
        id: "in-d-303-1",
        documentName: "MOA & AOA / LLP Agreement",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "in-d-303-2",
        documentName: "Signed Engagement Letter",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "in-d-303-3",
        documentName: "Board Resolution for Authorized Signatory",
        mandatory: true,
        status: "Received",
      },
      {
        id: "in-d-303-4",
        documentName: "Previous Year ITR & Form 3CD Audit Report",
        mandatory: true,
        status: "Pending",
      },
    ],
  },
  {
    id: "IN-ONB-302",
    clientName: "Malabar Spice Exports LLP",
    customerId: "CUST-2138",
    leadRef: "LD-8029",
    owner: "A. Iyer",
    reviewer: "P. Sharma",
    targetGoLive: "2026-12-12",
    holdWorkTickets: true,
    status: "Ready for work",
    services: [
      instantiateServiceOnboarding(INDIA_SERVICE_BLUEPRINTS[1]!, "inonb302", 6),
      instantiateServiceOnboarding(INDIA_SERVICE_BLUEPRINTS[0]!, "inonb302", 7),
    ],
    docs: [
      {
        id: "in-d-302-1",
        documentName: "GST REG-06 & Export LUT Certificate",
        mandatory: true,
        status: "Verified",
        expiryDate: "31/03/2027",
      },
      {
        id: "in-d-302-2",
        documentName: "IEC Code Certificate",
        mandatory: true,
        status: "Verified",
      },
      {
        id: "in-d-302-3",
        documentName: "Opening Trial Balance (Tally XML)",
        mandatory: true,
        status: "Verified",
      },
    ],
  },
];
