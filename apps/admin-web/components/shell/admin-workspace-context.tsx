"use client";

import { Badge } from "@booker-ops/ui";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SetStateAction,
} from "react";
import { CLIENT_ROWS, type OperationalRow } from "../../lib/admin-data";
import { FIRM_CONFIGS, type FirmId } from "../../lib/firm-data";
import { INDIA_CLIENT_ROWS } from "../../lib/india-data";
import {
  INITIAL_INDIA_THREADS,
  INITIAL_UAE_THREADS,
  type Thread,
} from "../../lib/messages-data";

export type AdminRole =
  "Admin" | "Partner / Manager" | "Sales" | "Onboarding" | "Accounts Manager" | "Staff";

export const ROLE_PROFILES: Record<
  AdminRole,
  { user: string; roleTitle: string; scopeSummary: string }
> = {
  Admin: {
    user: "Operations Admin",
    roleTitle: "Firm administrator",
    scopeSummary: "Full workspace, RBAC, workflows, audit logs & all client records",
  },
  "Partner / Manager": {
    user: "Maya Okafor",
    roleTitle: "Partner / Manager",
    scopeSummary:
      "Executive approvals, Tier 2 SLA escalations, audit read & firm forecasts",
  },
  Sales: {
    user: "O. Haddad",
    roleTitle: "Sales Executive",
    scopeSummary: "Own & team CRM leads, Meta campaign attribution & Won conversion",
  },
  Onboarding: {
    user: "L. Nasser",
    roleTitle: "Onboarding Specialist",
    scopeSummary: "KYC verification checklists, Trade License expiry & client handovers",
  },
  "Accounts Manager": {
    user: "A. Khan",
    roleTitle: "Accounts Manager",
    scopeSummary: "Work allocation, bulk assignment, SLA tracking & client approvals",
  },
  Staff: {
    user: "S. Joseph",
    roleTitle: "Tax & Accounting Staff",
    scopeSummary: "Assigned Work Numbers, checklists, document requests & internal chat",
  },
};

export type AdminNotification = {
  id: string;
  title: string;
  subtitle: string;
  category: "Escalation" | "Document Expiry" | "Client Reply" | "Onboarding";
  time: string;
  href: string;
  unread: boolean;
  tone: "amber" | "blue" | "green" | "rose";
};

const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "N-01",
    title: "Tier 2 Escalation: WK-2026-01827 Overdue",
    subtitle: "Cedar & Co. Consultants · Escalated from M. Ali to Maya Okafor",
    category: "Escalation",
    time: "18m ago",
    href: "/needs-attention",
    unread: true,
    tone: "rose",
  },
  {
    id: "N-02",
    title: "Trade License expiring in 9 days",
    subtitle: "Northwind Trading LLC (CUST-1042) · Automated client reminder sent",
    category: "Document Expiry",
    time: "1h ago",
    href: "/documents",
    unread: true,
    tone: "amber",
  },
  {
    id: "N-03",
    title: "Unanswered client thread (> 24h)",
    subtitle: "Brightline Studio FZ-LLC · Re: November ENBD statement upload",
    category: "Client Reply",
    time: "3h ago",
    href: "/messages",
    unread: true,
    tone: "blue",
  },
  {
    id: "N-04",
    title: "Onboarding checklist 100% verified",
    subtitle: "Sands & Co. Contracting LLC (CUST-1138) · Ready for A. Khan",
    category: "Onboarding",
    time: "Today, 09:10",
    href: "/onboarding",
    unread: false,
    tone: "green",
  },
];

type ToastItem = { id: number; message: string };

export type ShareReportPayload = {
  scope: "firm" | "client";
  reportId: string;
  reportTitle: string;
  period: string;
  summaryMetric: string;
  format?: "pdf" | "csv";
  clientId?: string;
  clientName?: string;
};

export type PageSearchFilter = {
  path: string;
  query: string;
  highlightId?: string;
  openId?: string;
  token: number;
};

type AdminWorkspaceContextValue = {
  activeFirm: FirmId;
  setActiveFirm: (firm: FirmId) => void;
  firmConfig: (typeof FIRM_CONFIGS)[FirmId];
  activeRole: AdminRole;
  setActiveRole: (role: AdminRole) => void;
  userProfile: { user: string; roleTitle: string; scopeSummary: string };
  twoFactorEnabled: boolean;
  setTwoFactorEnabled: (enabled: boolean) => void;
  sessionTimeoutMinutes: number;
  setSessionTimeoutMinutes: (minutes: number) => void;
  notifications: AdminNotification[];
  unreadCount: number;
  clients: OperationalRow[];
  setFirmClients: (next: SetStateAction<OperationalRow[]>) => void;
  threads: Thread[];
  setFirmThreads: (next: SetStateAction<Thread[]>) => void;
  pageSearchFilter: PageSearchFilter | null;
  navResetToken: number;
  applyPageSearchFilter: (filter: Omit<PageSearchFilter, "token">) => void;
  clearPageSearchFilter: (resetNav?: boolean) => void;
  shareReportToChat: (payload: ShareReportPayload) => string;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  notify: (message: string) => void;
};

const AdminWorkspaceContext = createContext<AdminWorkspaceContextValue | null>(null);

export function AdminWorkspaceProvider({ children }: { children: ReactNode }) {
  const [activeFirm, setActiveFirmState] = useState<FirmId>("uae");
  const [activeRole, setActiveRole] = useState<AdminRole>("Admin");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(30);
  const [notifications, setNotifications] =
    useState<AdminNotification[]>(INITIAL_NOTIFICATIONS);
  const [clientsByFirm, setClientsByFirm] = useState<Record<FirmId, OperationalRow[]>>({
    uae: CLIENT_ROWS,
    india: INDIA_CLIENT_ROWS,
  });
  const [threadsByFirm, setThreadsByFirm] = useState<Record<FirmId, Thread[]>>({
    uae: INITIAL_UAE_THREADS,
    india: INITIAL_INDIA_THREADS,
  });
  const [pageSearchFilter, setPageSearchFilter] = useState<PageSearchFilter | null>(null);
  const [navResetToken, setNavResetToken] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  function setActiveFirm(firm: FirmId) {
    setActiveFirmState(firm);
    setPageSearchFilter(null);
  }

  function applyPageSearchFilter(filter: Omit<PageSearchFilter, "token">) {
    setPageSearchFilter({
      ...filter,
      token: Date.now() + Math.random(),
    });
  }

  function clearPageSearchFilter(resetNav = false) {
    setPageSearchFilter(null);
    if (resetNav) {
      setNavResetToken((prev) => prev + 1);
    }
  }

  const unreadCount = notifications.filter((n) => n.unread).length;
  const clients = clientsByFirm[activeFirm];
  const threads = threadsByFirm[activeFirm];

  function setFirmClients(next: SetStateAction<OperationalRow[]>) {
    setClientsByFirm((prev) => {
      const current = prev[activeFirm];
      const updated = typeof next === "function" ? next(current) : next;
      return { ...prev, [activeFirm]: updated };
    });
  }

  function setFirmThreads(next: SetStateAction<Thread[]>) {
    setThreadsByFirm((prev) => {
      const current = prev[activeFirm];
      const updated = typeof next === "function" ? next(current) : next;
      return { ...prev, [activeFirm]: updated };
    });
  }

  function shareReportToChat(payload: ShareReportPayload): string {
    const sender = ROLE_PROFILES[activeRole].user;
    const teamHead = activeFirm === "india" ? "Priya Nair" : "Maya Okafor";
    const ext = payload.format === "csv" ? "csv" : "pdf";
    const attachmentName = `${payload.reportId}-${payload.reportTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36)}.${ext}`;

    if (payload.scope === "client" && payload.clientName) {
      const clientPrefix = `${payload.clientName} — `;
      const cleanTitle = payload.reportTitle.startsWith(clientPrefix)
        ? payload.reportTitle.slice(clientPrefix.length)
        : payload.reportTitle;
      const clientNeedle = payload.clientName
        .split(/\s+/)
        .slice(0, 2)
        .join(" ")
        .toLowerCase();
      const existing = threads.find(
        (t) =>
          t.scope === "Client Portal" &&
          (t.title.toLowerCase().includes(payload.clientName!.toLowerCase()) ||
            (clientNeedle.length > 3 && t.title.toLowerCase().includes(clientNeedle))),
      );
      const targetTitle = existing?.title ?? `Client Thread · ${payload.clientName}`;
      const newMessage = {
        sender,
        time: "Just now",
        body: `${cleanTitle} (${payload.period}) for ${payload.clientName}.`,
        attachments: [attachmentName],
      };

      setFirmThreads((prev) => {
        if (existing) {
          return prev.map((t) =>
            t.id === existing.id
              ? { ...t, unread: t.unread + 1, messages: [...t.messages, newMessage] }
              : t,
          );
        }
        return [
          {
            id: `client-thread-${Date.now()}`,
            title: targetTitle,
            scope: "Client Portal",
            unread: 1,
            messages: [newMessage],
          },
          ...prev,
        ];
      });
      return targetTitle;
    }

    const existingInternal =
      threads.find(
        (t) => t.scope === "Internal" && t.title.includes("leadership-reports"),
      ) ?? null;
    const targetTitle = existingInternal?.title ?? "#leadership-reports";
    const newMessage = {
      sender,
      time: "Just now",
      body: `@${teamHead} ${payload.reportTitle} (${payload.period}) — ${payload.summaryMetric}.`,
      attachments: [attachmentName],
    };

    setFirmThreads((prev) => {
      if (existingInternal) {
        return prev.map((t) =>
          t.id === existingInternal.id
            ? { ...t, unread: t.unread + 1, messages: [...t.messages, newMessage] }
            : t,
        );
      }
      return [
        {
          id: `firm-reports-${Date.now()}`,
          title: targetTitle,
          scope: "Internal",
          unread: 1,
          messages: [newMessage],
        },
        ...prev,
      ];
    });
    return targetTitle;
  }

  function markNotificationRead(id: string) {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  function notify(message: string) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }

  return (
    <AdminWorkspaceContext.Provider
      value={{
        activeFirm,
        setActiveFirm,
        firmConfig: FIRM_CONFIGS[activeFirm],
        activeRole,
        setActiveRole,
        userProfile: ROLE_PROFILES[activeRole],
        twoFactorEnabled,
        setTwoFactorEnabled,
        sessionTimeoutMinutes,
        setSessionTimeoutMinutes,
        notifications,
        unreadCount,
        clients,
        setFirmClients,
        threads,
        setFirmThreads,
        pageSearchFilter,
        navResetToken,
        applyPageSearchFilter,
        clearPageSearchFilter,
        shareReportToChat,
        markNotificationRead,
        markAllRead,
        notify,
      }}
    >
      {children}
      {toasts.length > 0 ? (
        <div
          aria-live="polite"
          style={{
            position: "fixed",
            right: 20,
            bottom: 20,
            zIndex: 200,
            display: "grid",
            gap: 8,
            maxWidth: 360,
          }}
        >
          {toasts.map((toast) => (
            <div className="bo-toast" key={toast.id}>
              <Badge tone="green">Done</Badge>
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      ) : null}
    </AdminWorkspaceContext.Provider>
  );
}

export function useAdminWorkspace(): AdminWorkspaceContextValue {
  const ctx = useContext(AdminWorkspaceContext);
  if (!ctx) {
    throw new Error("useAdminWorkspace must be used within AdminWorkspaceProvider");
  }
  return ctx;
}

export function useRouteSearchQuery(options?: {
  onAppliedOrReset?: () => void;
  onOpenId?: (id: string) => void;
}): {
  query: string;
  setQuery: (nextValue: string) => void;
  highlightedId: string | null;
} {
  const pathname = usePathname();
  const { pageSearchFilter, clearPageSearchFilter, navResetToken } = useAdminWorkspace();
  const matchesCurrentRoute =
    Boolean(pageSearchFilter) && pathname === pageSearchFilter?.path;

  const [query, setQueryState] = useState(() =>
    matchesCurrentRoute && pageSearchFilter ? pageSearchFilter.query : "",
  );
  const appliedTokenRef = useRef<number>(0);
  const lastNavResetRef = useRef<number>(navResetToken);
  const onAppliedOrResetRef = useRef(options?.onAppliedOrReset);
  const onOpenIdRef = useRef(options?.onOpenId);

  useEffect(() => {
    onAppliedOrResetRef.current = options?.onAppliedOrReset;
    onOpenIdRef.current = options?.onOpenId;
  }, [options?.onAppliedOrReset, options?.onOpenId]);

  useEffect(() => {
    if (appliedTokenRef.current !== 0 || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlQ = params.get("q");
    const urlOpen = params.get("open");
    if (urlQ && urlQ.trim()) {
      setQueryState(urlQ.trim());
    }
    if (urlOpen && urlOpen.trim()) {
      onOpenIdRef.current?.(urlOpen.trim());
    }
  }, []);

  useEffect(() => {
    if (
      pageSearchFilter &&
      pathname === pageSearchFilter.path &&
      pageSearchFilter.token !== appliedTokenRef.current
    ) {
      appliedTokenRef.current = pageSearchFilter.token;
      setQueryState(pageSearchFilter.query);
      onAppliedOrResetRef.current?.();
      if (pageSearchFilter.openId) {
        onOpenIdRef.current?.(pageSearchFilter.openId);
      }
    }
  }, [pageSearchFilter, pathname]);

  useEffect(() => {
    if (navResetToken !== lastNavResetRef.current) {
      lastNavResetRef.current = navResetToken;
      appliedTokenRef.current = 0;
      setQueryState("");
      onAppliedOrResetRef.current?.();
    }
  }, [navResetToken]);

  function setQuery(nextValue: string) {
    setQueryState(nextValue);
    if (pageSearchFilter && pathname === pageSearchFilter.path) {
      clearPageSearchFilter();
    }
    if (
      !nextValue.trim() &&
      typeof window !== "undefined" &&
      window.location.search.includes("q=")
    ) {
      const url = new URL(window.location.href);
      url.searchParams.delete("q");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  }

  const highlightedId =
    matchesCurrentRoute && pageSearchFilter?.highlightId
      ? pageSearchFilter.highlightId
      : null;

  return { query, setQuery, highlightedId };
}
