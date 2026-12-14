import {
  ATTENTION_ROWS,
  CLIENT_DETAILS,
  CLIENT_ROWS,
  CRM_LEADS,
  DOCUMENT_ROWS,
  DOCUMENT_VERSIONS,
  ONBOARDING_CHECKLISTS,
  ONBOARDING_ROWS,
  REQUEST_ROWS,
  WORK_DETAILS,
  WORK_ROWS,
  type ClientProfileDetail,
  type DocumentVersionEntry,
  type LeadRecord,
  type OnboardingChecklistItem,
  type OperationalRow,
  type WorkDetailInfo,
} from "./admin-data";
import {
  INDIA_ATTENTION_ROWS,
  INDIA_AUDIT_LOG_ROWS,
  INDIA_CLIENT_DETAILS,
  INDIA_CLIENT_ROWS,
  INDIA_CRM_LEADS,
  INDIA_DOCUMENT_ROWS,
  INDIA_DOCUMENT_VERSIONS,
  INDIA_IMPORT_BATCH_ROWS,
  INDIA_ONBOARDING_CHECKLISTS,
  INDIA_ONBOARDING_ROWS,
  INDIA_REPORT_ROWS,
  INDIA_REQUEST_ROWS,
  INDIA_WORK_DETAILS,
  INDIA_WORK_ROWS,
} from "./india-data";

export type FirmId = "uae" | "india";

export function formatCompactCurrency(amount: number, currency: "AED" | "INR"): string {
  if (currency === "INR") {
    if (amount >= 10_000_000) {
      return `INR ${(amount / 10_000_000).toFixed(2)} Cr`;
    }
    if (amount >= 100_000) {
      return `INR ${(amount / 100_000).toFixed(1)}L`;
    }
    return `INR ${amount.toLocaleString("en-IN")}`;
  }
  if (amount >= 1000) {
    return `AED ${Math.round(amount / 1000).toLocaleString("en-US")}k`;
  }
  return `AED ${amount.toLocaleString("en-US")}`;
}

export const FIRM_CONFIGS: Record<
  FirmId,
  {
    id: FirmId;
    name: string;
    region: string;
    shortRegion: string;
    currency: "AED" | "INR";
    timezone: string;
    owners: string[];
  }
> = {
  uae: {
    id: "uae",
    name: "Booker",
    region: "Firm workspace · UAE",
    shortRegion: "UAE",
    currency: "AED",
    timezone: "Asia/Dubai",
    owners: [
      "A. Khan",
      "S. Joseph",
      "Maya Okafor",
      "R. Mehta",
      "M. Ali",
      "L. Nasser",
      "O. Haddad",
    ],
  },
  india: {
    id: "india",
    name: "Booker",
    region: "Firm workspace · India",
    shortRegion: "India",
    currency: "INR",
    timezone: "Asia/Kolkata",
    owners: [
      "P. Sharma",
      "A. Iyer",
      "Priya Nair",
      "V. Kapoor",
      "R. Deshmukh",
      "N. Kulkarni",
      "K. Mehra",
    ],
  },
};

export const ALL_CLIENT_DETAILS: Record<string, ClientProfileDetail> = {
  ...CLIENT_DETAILS,
  ...INDIA_CLIENT_DETAILS,
};

export const ALL_ONBOARDING_CHECKLISTS: Record<string, OnboardingChecklistItem[]> = {
  ...ONBOARDING_CHECKLISTS,
  ...INDIA_ONBOARDING_CHECKLISTS,
};

export const ALL_DOCUMENT_VERSIONS: Record<string, DocumentVersionEntry[]> = {
  ...DOCUMENT_VERSIONS,
  ...INDIA_DOCUMENT_VERSIONS,
};

export const ALL_WORK_DETAILS: Record<string, WorkDetailInfo> = {
  ...WORK_DETAILS,
  ...INDIA_WORK_DETAILS,
};

export function getFirmLeads(firm: FirmId): LeadRecord[] {
  return firm === "india" ? INDIA_CRM_LEADS : CRM_LEADS;
}

export function getFirmOperationalRows(
  firm: FirmId,
  kind:
    | "client"
    | "onboarding"
    | "document"
    | "work"
    | "assignment"
    | "request"
    | "audit"
    | "import"
    | "report"
    | undefined,
  fallbackRows: OperationalRow[],
): OperationalRow[] {
  if (kind === "assignment") {
    const base = firm === "india" ? INDIA_WORK_ROWS : WORK_ROWS;
    return [...base].sort((a, b) => {
      const aScore =
        a.owner === "Unassigned" || a.status === "Pending assignment" ? 0 : 1;
      const bScore =
        b.owner === "Unassigned" || b.status === "Pending assignment" ? 0 : 1;
      return aScore - bScore;
    });
  }
  if (firm !== "india") return fallbackRows;
  switch (kind) {
    case "client":
      return INDIA_CLIENT_ROWS;
    case "onboarding":
      return INDIA_ONBOARDING_ROWS;
    case "document":
      return INDIA_DOCUMENT_ROWS;
    case "work":
      return INDIA_WORK_ROWS;
    case "request":
      return INDIA_REQUEST_ROWS;
    case "audit":
      return INDIA_AUDIT_LOG_ROWS;
    case "import":
      return INDIA_IMPORT_BATCH_ROWS;
    case "report":
      return INDIA_REPORT_ROWS;
    default:
      return fallbackRows === ATTENTION_ROWS
        ? INDIA_ATTENTION_ROWS
        : fallbackRows === CLIENT_ROWS
          ? INDIA_CLIENT_ROWS
          : fallbackRows === ONBOARDING_ROWS
            ? INDIA_ONBOARDING_ROWS
            : fallbackRows === DOCUMENT_ROWS
              ? INDIA_DOCUMENT_ROWS
              : fallbackRows === REQUEST_ROWS
                ? INDIA_REQUEST_ROWS
                : fallbackRows === WORK_ROWS
                  ? INDIA_WORK_ROWS
                  : fallbackRows;
  }
}
