"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  Dialog,
  Drawer,
  Field,
  Select,
  Switch,
  WorkspaceShell,
  type NavSection,
} from "@booker-ops/ui";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  CRM_LEADS,
  DOCUMENT_ROWS,
  WORK_ROWS,
  type OperationalRow,
} from "../../lib/admin-data";
import { FIRM_CONFIGS, type FirmId } from "../../lib/firm-data";
import {
  INDIA_CRM_LEADS,
  INDIA_DOCUMENT_ROWS,
  INDIA_WORK_ROWS,
} from "../../lib/india-data";
import { ChartRevealProvider } from "../shared/chart-reveal-provider";
import { SplashScreen } from "./splash-screen";
import {
  AdminWorkspaceProvider,
  ROLE_PROFILES,
  useAdminWorkspace,
  type AdminRole,
} from "./admin-workspace-context";

const ROUTE_TITLES: Record<string, string> = {
  "/": "Today",
  "/dashboard": "Today",
  "/needs-attention": "Needs attention",
  "/alerts": "Needs attention",
  "/crm": "Lead pipeline",
  "/crm/pipeline": "Pipeline board",
  "/crm/leads": "Leads directory",
  "/crm/campaigns": "Campaigns",
  "/crm/assignment-rules": "Assignment rules",
  "/crm/meta": "Meta Lead Ads",
  "/campaigns": "Campaign insights",
  "/clients": "Clients",
  "/onboarding": "Onboarding",
  "/documents": "Documents",
  "/assignments": "Assignment queue",
  "/pending-assignment": "Assignment queue",
  "/work": "All work",
  "/my-tasks": "My tasks",
  "/vat": "VAT tracker",
  "/bookkeeping": "Bookkeeping tracker",
  "/data-entry-log": "Data entry log",
  "/calendar": "Work calendar",
  "/reports": "Reports & exports",
  "/requests": "Requests",
  "/messages": "Messages",
  "/services": "Services & workflows",
  "/templates": "Work templates",
  "/plans": "Retainer plans",
  "/sop": "SOP & checklists",
  "/team": "Members & roles",
  "/team/performance": "Staff performance",
  "/roles": "Roles & Permissions",
  "/audit-log": "Audit log",
  "/import": "Import data",
  "/settings": "Settings",
};

type SearchMatch = {
  id: string;
  title: string;
  subtitle: string;
  type: "Client" | "Work" | "Document" | "Lead";
  href: string;
  targetPath: string;
  filterQuery: string;
  highlightId?: string;
  openId?: string;
  score: number;
};

const WORK_INTENT_WORDS = new Set([
  "work",
  "works",
  "task",
  "tasks",
  "job",
  "jobs",
  "ticket",
  "tickets",
]);

function matchesAllTokens(haystack: string, tokens: string[]): boolean {
  return tokens.length > 0 && tokens.every((tok) => haystack.includes(tok));
}

function workBelongsToClient(work: OperationalRow, client: OperationalRow): boolean {
  const hay = `${work.title} ${work.subtitle}`.toLowerCase();
  return (
    hay.includes(client.id.toLowerCase()) || hay.includes(client.title.toLowerCase())
  );
}

function ShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    activeFirm,
    setActiveFirm,
    firmConfig,
    activeRole,
    setActiveRole,
    userProfile,
    twoFactorEnabled,
    setTwoFactorEnabled,
    sessionTimeoutMinutes,
    setSessionTimeoutMinutes,
    notifications,
    unreadCount,
    clients,
    markNotificationRead,
    markAllRead,
    applyPageSearchFilter,
    clearPageSearchFilter,
    notify,
  } = useAdminWorkspace();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchIndex, setSearchIndex] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<"all" | "unread">("all");
  const [userDialogOpen, setUserDialogOpen] = useState(false);

  const navigation: NavSection[] = useMemo(
    () => [
      {
        items: [
          { label: "Today", href: "/", icon: "grid" },
          {
            label: "Needs attention",
            href: "/needs-attention",
            icon: "inbox",
            count: String(Math.max(unreadCount, 5)),
          },
        ],
      },
      {
        label: "Sales & CRM",
        items: [
          { label: "Lead pipeline", href: "/crm", icon: "users" },
          { label: "Campaign insights", href: "/campaigns", icon: "chart" },
        ],
      },
      {
        label: "Client lifecycle",
        items: [
          { label: "Clients", href: "/clients", icon: "building" },
          { label: "Onboarding", href: "/onboarding", icon: "clipboard" },
          { label: "Documents", href: "/documents", icon: "file" },
        ],
      },
      {
        label: "Work operations",
        items: [
          { label: "Assignment queue", href: "/assignments", icon: "briefcase" },
          { label: "All work", href: "/work", icon: "folder" },
          { label: "Work calendar", href: "/calendar", icon: "calendar" },
          { label: "Reports", href: "/reports", icon: "chart" },
        ],
      },
      {
        label: "Collaboration",
        items: [
          { label: "Requests", href: "/requests", icon: "inbox" },
          { label: "Messages", href: "/messages", icon: "message" },
        ],
      },
      {
        label: "Configuration",
        items: [
          { label: "Services & workflows", href: "/services", icon: "clipboard" },
          {
            label: "Team & permissions",
            href: "/team",
            icon: "users",
            children: [
              { label: "Members & roles", href: "/team" },
              { label: "Staff performance", href: "/team/performance" },
            ],
          },
          { label: "Audit log", href: "/audit-log", icon: "shield" },
          { label: "Import data", href: "/import", icon: "upload" },
          { label: "Settings", href: "/settings", icon: "settings" },
        ],
      },
    ],
    [unreadCount],
  );

  const searchResults = useMemo<SearchMatch[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const tokens = q.split(/\s+/).filter(Boolean);
    const hasWorkIntent = tokens.some((tok) => WORK_INTENT_WORDS.has(tok));
    const nonWorkTokens = tokens.filter((tok) => !WORK_INTENT_WORDS.has(tok));

    const clientPool = clients;
    const workPool = activeFirm === "india" ? INDIA_WORK_ROWS : WORK_ROWS;
    const docPool = activeFirm === "india" ? INDIA_DOCUMENT_ROWS : DOCUMENT_ROWS;
    const leadPool = activeFirm === "india" ? INDIA_CRM_LEADS : CRM_LEADS;

    const candidates: SearchMatch[] = [];

    for (const c of clientPool) {
      const clientTitleLower = c.title.toLowerCase();
      const clientIdLower = c.id.toLowerCase();
      const clientNameHay = `${clientIdLower} ${clientTitleLower}`;
      const clientFullHay =
        `${clientNameHay} ${c.subtitle} ${c.category} ${c.owner}`.toLowerCase();
      const clientWorks = workPool.filter((w) => workBelongsToClient(w, c));

      if (!hasWorkIntent && matchesAllTokens(clientFullHay, tokens)) {
        const exactMatch = clientTitleLower === q || clientIdLower === q;
        const prefixMatch = clientTitleLower.startsWith(q);
        const titleSubMatch = clientTitleLower.includes(q);
        const score = exactMatch ? 260 : prefixMatch ? 225 : titleSubMatch ? 200 : 140;

        candidates.push({
          id: c.id,
          title: c.title,
          subtitle: `${c.id} · ${c.category}`,
          type: "Client",
          targetPath: "/clients",
          filterQuery: "",
          highlightId: c.id,
          openId: c.id,
          href: `/clients?open=${encodeURIComponent(c.id)}`,
          score,
        });
      }

      const queryTokensForClientWork = hasWorkIntent ? nonWorkTokens : tokens;
      if (queryTokensForClientWork.length > 0) {
        const matchedNameTokens = queryTokensForClientWork.filter((tok) =>
          clientNameHay.includes(tok),
        );
        const leftoverTokens = queryTokensForClientWork.filter(
          (tok) => !clientNameHay.includes(tok),
        );
        const clientMatchesAll = matchesAllTokens(
          clientFullHay,
          queryTokensForClientWork,
        );
        const scopedWorks =
          leftoverTokens.length > 0
            ? clientWorks.filter((w) => {
                const wh =
                  `${w.id} ${w.title} ${w.subtitle} ${w.category} ${w.owner} ${w.status}`.toLowerCase();
                return matchesAllTokens(wh, leftoverTokens);
              })
            : clientWorks;

        const isClientWorkMatch =
          matchedNameTokens.length > 0 && (clientMatchesAll || scopedWorks.length > 0);

        if (isClientWorkMatch) {
          const hasTopicFilter = leftoverTokens.length > 0 && scopedWorks.length > 0;
          const workFilterQuery = hasTopicFilter
            ? `${c.title} ${leftoverTokens.join(" ")}`
            : c.title;
          const workCount = scopedWorks.length;
          const exactClientName =
            clientTitleLower === nonWorkTokens.join(" ") ||
            clientIdLower === nonWorkTokens.join(" ");

          candidates.push({
            id: `all-work-${c.id}`,
            title: `${c.title} — All work (${workCount})`,
            subtitle: `${c.id} · ${workCount} active item${workCount === 1 ? "" : "s"} · Open on Work page`,
            type: "Work",
            targetPath: "/work",
            filterQuery: workFilterQuery,
            href: `/work?q=${encodeURIComponent(workFilterQuery)}`,
            score: hasWorkIntent ? (exactClientName ? 310 : 290) : 175,
          });
        }
      }
    }

    const workTokens = hasWorkIntent ? nonWorkTokens : tokens;
    for (const w of workPool) {
      const workTitleCatHay = `${w.id} ${w.title} ${w.category}`.toLowerCase();
      const workSubHay = w.subtitle.toLowerCase();
      const workFullHay =
        `${workTitleCatHay} ${workSubHay} ${w.owner} ${w.status}`.toLowerCase();

      const matchesWork =
        hasWorkIntent && workTokens.length === 0
          ? true
          : matchesAllTokens(workFullHay, workTokens);

      if (!matchesWork) continue;

      const exactWork = w.id.toLowerCase() === q || w.title.toLowerCase() === q;
      const spansTitleAndClient =
        !hasWorkIntent &&
        workTokens.length >= 2 &&
        workTokens.some((t) => workSubHay.includes(t)) &&
        workTokens.some((t) => workTitleCatHay.includes(t));
      const titleOrIdSub =
        w.title.toLowerCase().includes(q) || w.id.toLowerCase().includes(q);
      const score = exactWork
        ? 255
        : spansTitleAndClient
          ? 245
          : hasWorkIntent
            ? workTokens.length === 0
              ? 130
              : 220
            : titleOrIdSub
              ? 210
              : 150;

      candidates.push({
        id: w.id,
        title: w.title,
        subtitle: `${w.id} · ${w.subtitle} · ${w.owner}`,
        type: "Work",
        targetPath: "/work",
        filterQuery: "",
        highlightId: w.id,
        openId: w.id,
        href: `/work?open=${encodeURIComponent(w.id)}`,
        score,
      });
    }

    if (!hasWorkIntent) {
      for (const d of docPool) {
        const docHay =
          `${d.id} ${d.title} ${d.subtitle} ${d.category} ${d.status} ${d.owner}`.toLowerCase();
        if (!matchesAllTokens(docHay, tokens)) continue;
        const exactDoc = d.id.toLowerCase() === q || d.title.toLowerCase() === q;
        candidates.push({
          id: d.id,
          title: d.title,
          subtitle: `${d.id} · ${d.status}`,
          type: "Document",
          targetPath: "/documents",
          filterQuery: "",
          highlightId: d.id,
          openId: d.id,
          href: `/documents?open=${encodeURIComponent(d.id)}`,
          score: exactDoc ? 250 : d.title.toLowerCase().includes(q) ? 180 : 135,
        });
      }

      for (const l of leadPool) {
        const leadHay =
          `${l.id} ${l.company} ${l.contact} ${l.service} ${l.stage} ${l.source}`.toLowerCase();
        if (!matchesAllTokens(leadHay, tokens)) continue;
        const exactLead = l.id.toLowerCase() === q || l.company.toLowerCase() === q;
        candidates.push({
          id: l.id,
          title: l.company,
          subtitle: `${l.id} · ${l.stage} · ${l.source}`,
          type: "Lead",
          targetPath: "/crm/leads",
          filterQuery: "",
          highlightId: l.id,
          openId: l.id,
          href: `/crm/leads?open=${encodeURIComponent(l.id)}`,
          score: exactLead ? 248 : l.company.toLowerCase().includes(q) ? 170 : 130,
        });
      }
    }

    const seen = new Set<string>();
    return candidates
      .sort((a, b) => b.score - a.score)
      .filter((item) => {
        const key = `${item.type}:${item.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 8);
  }, [activeFirm, clients, searchQuery]);

  const resolvedPath = pathname.startsWith("/crm/") ? "/crm" : pathname;
  const breadcrumb = ROUTE_TITLES[pathname] ?? "Workspace";

  const effectiveSearchIndex =
    searchResults.length > 0 ? Math.min(searchIndex, searchResults.length - 1) : 0;

  function openSearchMatch(match: SearchMatch) {
    setSearchQuery("");
    setSearchIndex(0);
    applyPageSearchFilter({
      path: match.targetPath,
      query: match.filterQuery,
      ...(match.highlightId ? { highlightId: match.highlightId } : {}),
      ...(match.openId ? { openId: match.openId } : {}),
    });
    router.push(match.href, { scroll: true });
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setSearchQuery("");
      setSearchIndex(0);
      event.currentTarget.blur();
      return;
    }
    if (searchResults.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSearchIndex((prev) => (prev + 1) % searchResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSearchIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = searchResults[effectiveSearchIndex];
      if (target) openSearchMatch(target);
    }
  }

  const visibleNotifications = notifications.filter((n) =>
    notifFilter === "all" ? true : n.unread,
  );

  const searchPopover =
    searchQuery.trim().length > 0 ? (
      <div
        role="listbox"
        style={{
          position: "absolute",
          top: "calc(100% + 6px)",
          left: 0,
          right: 0,
          minWidth: 320,
          zIndex: 60,
          border: "1px solid var(--bo-border)",
          borderRadius: "var(--bo-radius-lg)",
          background: "var(--bo-panel)",
          boxShadow: "var(--bo-shadow-lg)",
          padding: 6,
          display: "grid",
          gap: 4,
        }}
      >
        <div
          className="bo-muted"
          style={{
            padding: "4px 8px",
            fontSize: 10.5,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Scoped as {activeRole}</span>
          <span>{searchResults.length} matches · ↑↓ Enter</span>
        </div>
        {searchResults.length > 0 ? (
          searchResults.map((match, idx) => {
            const isHighlighted = idx === effectiveSearchIndex;
            return (
              <button
                aria-selected={isHighlighted}
                key={`${match.type}-${match.id}`}
                className="bo-nav-link"
                onClick={() => openSearchMatch(match)}
                onMouseEnter={() => setSearchIndex(idx)}
                style={{
                  width: "100%",
                  border: "none",
                  background: isHighlighted ? "var(--bo-active)" : "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                }}
                type="button"
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--bo-ink)" }}>
                    {match.title}
                  </div>
                  <div className="bo-muted" style={{ fontSize: 10.5 }}>
                    {match.subtitle}
                  </div>
                </div>
                <Badge tone={isHighlighted ? "green" : "blue"}>{match.type}</Badge>
              </button>
            );
          })
        ) : (
          <div className="bo-muted" style={{ padding: "12px 10px", fontSize: 12 }}>
            No matching clients, Work Numbers, documents or leads.
          </div>
        )}
      </div>
    ) : null;

  const firmOptions = [FIRM_CONFIGS.uae, FIRM_CONFIGS.india];

  return (
    <ChartRevealProvider firm={activeFirm}>
      <WorkspaceShell
        activeFirmId={activeFirm}
        appName={`Booker Ops ${firmConfig.shortRegion}`}
        breadcrumb={breadcrumb}
        currentPath={resolvedPath}
        collapsibleSections
        firms={firmOptions}
        notificationsCount={unreadCount}
        onCalendarClick={() => router.push("/calendar", { scroll: true })}
        onNavigate={(href) => {
          clearPageSearchFilter(true);
          router.push(href, { scroll: true });
        }}
        onNotificationsClick={() => setNotifOpen(true)}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setSearchIndex(0);
        }}
        onSearchKeyDown={handleSearchKeyDown}
        onSelectFirm={(firmId) => {
          const nextFirm = firmId as FirmId;
          setActiveFirm(nextFirm);
          notify(
            `Switched to ${FIRM_CONFIGS[nextFirm].name} · ${FIRM_CONFIGS[nextFirm].shortRegion} (${FIRM_CONFIGS[nextFirm].currency})`,
          );
        }}
        onUserClick={() => setUserDialogOpen(true)}
        role={userProfile.roleTitle}
        searchPopover={searchPopover}
        searchValue={searchQuery}
        sections={navigation}
        user={userProfile.user}
      >
        <div key={activeFirm}>{children}</div>
      </WorkspaceShell>

      <Drawer
        footer={
          <Button
            onClick={() => {
              markAllRead();
              notify("All notifications marked as read");
            }}
            variant="secondary"
          >
            Mark all read
          </Button>
        }
        onClose={() => setNotifOpen(false)}
        open={notifOpen}
        title={`Notifications & Escalations (${unreadCount} unread)`}
      >
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", gap: 6 }}>
            <Button
              onClick={() => setNotifFilter("all")}
              size="sm"
              variant={notifFilter === "all" ? "primary" : "secondary"}
            >
              All ({notifications.length})
            </Button>
            <Button
              onClick={() => setNotifFilter("unread")}
              size="sm"
              variant={notifFilter === "unread" ? "primary" : "secondary"}
            >
              Unread ({unreadCount})
            </Button>
          </div>

          {visibleNotifications.map((item) => (
            <Card key={item.id}>
              <CardBody style={{ display: "grid", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <Badge tone={item.tone}>{item.category}</Badge>
                  <span className="bo-muted" style={{ fontSize: 11 }}>
                    {item.time}
                  </span>
                </div>
                <strong style={{ fontSize: 13 }}>{item.title}</strong>
                <div className="bo-muted" style={{ fontSize: 12 }}>
                  {item.subtitle}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 4,
                  }}
                >
                  <Button
                    onClick={() => {
                      markNotificationRead(item.id);
                      setNotifOpen(false);
                      router.push(item.href, { scroll: true });
                    }}
                    size="sm"
                    variant="secondary"
                  >
                    Open item
                  </Button>
                  {item.unread ? (
                    <Button
                      onClick={() => {
                        markNotificationRead(item.id);
                        notify(`Acknowledged ${item.id}`);
                      }}
                      size="sm"
                      variant="ghost"
                    >
                      Acknowledge
                    </Button>
                  ) : (
                    <Badge tone="neutral">Read</Badge>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      </Drawer>

      <Dialog
        description="Preview Booker Ops under any SRS role perspective and manage session security."
        footer={
          <Button onClick={() => setUserDialogOpen(false)} variant="primary">
            Apply workspace profile
          </Button>
        }
        onClose={() => setUserDialogOpen(false)}
        open={userDialogOpen}
        title="Workspace Role & Session Security"
      >
        <div style={{ display: "grid", gap: 14 }}>
          <Field
            hint={ROLE_PROFILES[activeRole].scopeSummary}
            label="Active role perspective"
          >
            <Select
              onChange={(e) => {
                const nextRole = e.target.value as AdminRole;
                setActiveRole(nextRole);
                notify(`Switched preview perspective to ${nextRole}`);
              }}
              value={activeRole}
            >
              {(Object.keys(ROLE_PROFILES) as AdminRole[]).map((roleKey) => (
                <option key={roleKey} value={roleKey}>
                  {roleKey} — {ROLE_PROFILES[roleKey].user}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Session timeout policy (SRS §5.1)">
            <Select
              onChange={(e) => setSessionTimeoutMinutes(Number(e.target.value))}
              value={String(sessionTimeoutMinutes)}
            >
              <option value="15">15 minutes idle timeout</option>
              <option value="30">30 minutes idle timeout</option>
              <option value="60">60 minutes idle timeout</option>
            </Select>
          </Field>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 12px",
              borderRadius: "var(--bo-radius-md)",
              border: "1px solid var(--bo-border)",
              background: "var(--bo-inner)",
            }}
          >
            <div>
              <strong style={{ fontSize: 12.5 }}>Two-factor authentication (2FA)</strong>
              <div className="bo-muted" style={{ fontSize: 11 }}>
                Optional TOTP verification on staff &amp; client logins
              </div>
            </div>
            <Switch
              checked={twoFactorEnabled}
              onChange={(checked) => {
                setTwoFactorEnabled(checked);
                notify(
                  checked ? "2FA enforcement enabled" : "2FA enforcement set optional",
                );
              }}
            />
          </div>
        </div>
      </Dialog>
    </ChartRevealProvider>
  );
}

export function AdminWorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <AdminWorkspaceProvider>
      <SplashScreen />
      <ShellFrame>{children}</ShellFrame>
    </AdminWorkspaceProvider>
  );
}
