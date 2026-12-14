"use client";

import {
  Badge,
  Button,
  Card,
  CardHeader,
  Dialog,
  Field,
  Icon,
  Input,
  PageHeader,
  Select,
} from "@booker-ops/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Thread } from "../../lib/messages-data";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

const CURRENT_USER = "Maya Okafor";

type MentionCandidate = {
  id: string;
  label: string;
  subtitle: string;
  isAll?: boolean;
};

const UAE_MENTIONS: MentionCandidate[] = [
  { id: "all", label: "all", subtitle: "Notify everyone in this channel", isAll: true },
  { id: "m1", label: "Maya Okafor", subtitle: "Partner / Manager" },
  { id: "m2", label: "A. Khan", subtitle: "Accounts Manager · Tax & VAT" },
  { id: "m3", label: "Tariq Mansoor", subtitle: "Tax & Compliance Preparer" },
  { id: "m4", label: "S. Joseph", subtitle: "Accounting Staff" },
  { id: "m5", label: "Layla Nasser", subtitle: "Onboarding Specialist" },
  { id: "m6", label: "O. Haddad", subtitle: "Sales Executive" },
];

const INDIA_MENTIONS: MentionCandidate[] = [
  { id: "all", label: "all", subtitle: "Notify everyone in this channel", isAll: true },
  { id: "in-m1", label: "Priya Nair", subtitle: "Partner / Manager" },
  { id: "in-m2", label: "P. Sharma", subtitle: "Accounts Manager · GST & Tax" },
  { id: "in-m3", label: "A. Iyer", subtitle: "Bookkeeping & TDS" },
  { id: "in-m4", label: "N. Kulkarni", subtitle: "Onboarding Specialist" },
  { id: "in-m5", label: "K. Mehra", subtitle: "Sales Executive" },
];

function renderMessageBody(body: string) {
  const parts = body.split(/(@all|@[A-Z][a-zA-Z.]*(?:\s[A-Z][a-zA-Z.]*)?)/g);
  return parts.map((part, idx) =>
    part.startsWith("@") ? (
      <strong
        key={idx}
        style={{
          color: "var(--bo-blue)",
          background: "var(--bo-blue-soft)",
          padding: "0 4px",
          borderRadius: 4,
          fontWeight: 600,
        }}
      >
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

function getMessageDateSection(time: string): string {
  const commaIdx = time.indexOf(",");
  if (commaIdx !== -1) {
    return time.slice(0, commaIdx).trim();
  }
  return "Today";
}

function makeAvatarSvg(bg: string, fg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" rx="8" fill="${bg}"/><circle cx="18" cy="14" r="6" fill="${fg}"/><path d="M7 31c0-5.5 4.9-9.5 11-9.5s11 4 11 9.5" fill="${fg}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEFAULT_DUMMY_AVATAR = makeAvatarSvg("#f1f5f9", "#64748b");

const SENDER_AVATARS: Record<string, string> = {
  "A. Khan":
    "https://plus.unsplash.com/premium_photo-1671656349322-41de944d259b?fm=jpg&q=60&w=200&auto=format&fit=crop",
  "Tariq Mansoor": "https://randomuser.me/api/portraits/men/32.jpg",
  "S. Joseph":
    "https://images.unsplash.com/photo-1530194579541-703b0bbc9363?fm=jpg&q=60&w=200&auto=format&fit=crop",
  "Maya Okafor": "https://randomuser.me/api/portraits/women/44.jpg",
  "Layla Nasser":
    "https://plus.unsplash.com/premium_photo-1690407617542-2f210cf20d7e?fm=jpg&q=60&w=200&auto=format&fit=crop",
};

function ProfileAvatar({ name, avatarUrl }: { name: string; avatarUrl?: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = imgFailed
    ? DEFAULT_DUMMY_AVATAR
    : (avatarUrl ?? SENDER_AVATARS[name] ?? DEFAULT_DUMMY_AVATAR);

  return (
    <img
      alt={name}
      onError={() => setImgFailed(true)}
      src={src}
      style={{
        width: 26,
        height: 26,
        borderRadius: 6,
        objectFit: "cover",
        border: "1px solid var(--bo-border)",
        flexShrink: 0,
      }}
    />
  );
}

export function MessagesWorkspace() {
  const { activeFirm, threads, setFirmThreads: setThreads, notify } = useAdminWorkspace();
  const currentUserName = activeFirm === "india" ? "Priya Nair" : CURRENT_USER;
  const [activeId, setActiveId] = useState(threads[0]?.id ?? "t1");
  const [draft, setDraft] = useState("");
  const [pendingFiles, setPendingFiles] = useState<string[]>([]);
  const [newChannelOpen, setNewChannelOpen] = useState(false);
  const [channelTitle, setChannelTitle] = useState("");
  const [channelScope, setChannelScope] = useState<"Internal" | "Client Portal">(
    "Internal",
  );
  const [mentionDismissed, setMentionDismissed] = useState(false);
  const [mentionHighlightIdx, setMentionHighlightIdx] = useState(0);

  const feedRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0]!;

  const mentionMatch = draft.match(/(?:^|\s)@([A-Za-z0-9._\-\s]*)$/);
  const mentionQuery = mentionMatch ? (mentionMatch[1] ?? "") : null;

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null || mentionDismissed) return [];
    const basePool = activeFirm === "india" ? INDIA_MENTIONS : UAE_MENTIONS;
    const q = mentionQuery.toLowerCase();
    return basePool.filter((candidate) => candidate.label.toLowerCase().includes(q));
  }, [activeFirm, mentionDismissed, mentionQuery]);

  const showMentionMenu = mentionCandidates.length > 0;
  const safeHighlightIdx = Math.min(
    mentionHighlightIdx,
    Math.max(mentionCandidates.length - 1, 0),
  );

  useEffect(() => {
    const el = feedRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeThread.id, activeThread.messages.length]);

  function applyMention(candidate: MentionCandidate) {
    if (mentionMatch) {
      const tokenStart = draft.lastIndexOf("@");
      const prefix = tokenStart >= 0 ? draft.slice(0, tokenStart) : draft;
      setDraft(`${prefix}@${candidate.label} `);
    }
    setMentionHighlightIdx(0);
    setMentionDismissed(false);
    inputRef.current?.focus();
  }

  function send() {
    const text = draft.trim();
    if (!text && pendingFiles.length === 0) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  sender: currentUserName,
                  time: "Just now",
                  body: text || "Shared file attachment",
                  ...(pendingFiles.length > 0 ? { attachments: pendingFiles } : {}),
                },
              ],
            }
          : t,
      ),
    );
    setDraft("");
    setPendingFiles([]);
    setMentionDismissed(false);
  }

  function createChannel() {
    if (!channelTitle.trim()) return;
    const id = `t-${Date.now()}`;
    const formattedTitle =
      channelScope === "Internal" && !channelTitle.trim().startsWith("#")
        ? `#${channelTitle.trim().toLowerCase().replace(/\s+/g, "-")}`
        : channelTitle.trim();
    const nextThread: Thread = {
      id,
      title: formattedTitle,
      scope: channelScope,
      unread: 0,
      messages: [
        {
          sender: currentUserName,
          time: "Just now",
          body:
            channelScope === "Internal"
              ? "Started internal collaboration channel (isolated from Client Portal)."
              : "Opened dedicated Client Portal thread linked to Customer ID.",
        },
      ],
    };
    setThreads((prev) => [nextThread, ...prev]);
    setActiveId(id);
    setChannelTitle("");
    setNewChannelOpen(false);
    notify(`Created ${channelScope} conversation: ${formattedTitle}`);
  }

  return (
    <main>
      <PageHeader
        actions={
          <Button
            onClick={() => setNewChannelOpen(true)}
            trailingIcon="plus"
            variant="primary"
          >
            New channel
          </Button>
        }
        description="Internal team channels remain strictly isolated from Client Portal conversations"
        title="Messages"
      />

      <Card
        style={{
          display: "grid",
          gridTemplateColumns: "280px minmax(0, 1fr)",
          height: 560,
          background: "var(--bo-inner)",
        }}
      >
        <div
          style={{
            borderRight: "1px solid var(--bo-border)",
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {threads.map((t) => (
            <button
              aria-current={t.id === activeThread.id ? "page" : undefined}
              className="bo-nav-link"
              key={t.id}
              onClick={() => setActiveId(t.id)}
              style={{
                width: "100%",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                background: t.id === activeThread.id ? "var(--bo-active)" : "transparent",
              }}
              type="button"
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--bo-ink)" }}>
                  {t.title}
                </div>
                <div className="bo-muted" style={{ fontSize: 11, marginTop: 2 }}>
                  {t.scope}
                </div>
              </div>
              {t.unread > 0 ? <Badge tone="blue">{t.unread}</Badge> : null}
            </button>
          ))}
        </div>

        <div
          style={{ display: "flex", flexDirection: "column", minWidth: 0, minHeight: 0 }}
        >
          <CardHeader>
            <div>
              <span className="bo-panel-title">{activeThread.title}</span>
              <div className="bo-muted" style={{ fontSize: 11, marginTop: 2 }}>
                {activeThread.messages.length} messages · Signed in as {currentUserName}
              </div>
            </div>
            <Badge tone={activeThread.scope === "Internal" ? "neutral" : "green"}>
              {activeThread.scope}
            </Badge>
          </CardHeader>

          <div
            ref={feedRef}
            style={{
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              flex: 1,
              overflowY: "auto",
              background: "var(--bo-canvas)",
            }}
          >
            {activeThread.messages.map((msg, i) => {
              const isSelf = msg.sender === currentUserName;
              const dateSection = getMessageDateSection(msg.time);
              const prevDateSection =
                i > 0 ? getMessageDateSection(activeThread.messages[i - 1]!.time) : null;
              const showDateDivider = dateSection !== prevDateSection;

              return (
                <div
                  key={i}
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {showDateDivider && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        marginTop: i === 0 ? 0 : 6,
                      }}
                    >
                      <div
                        style={{ flex: 1, height: 1, background: "var(--bo-border)" }}
                      />
                      <Badge tone="neutral">{dateSection}</Badge>
                      <div
                        style={{ flex: 1, height: 1, background: "var(--bo-border)" }}
                      />
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: isSelf ? "flex-end" : "flex-start",
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "74%",
                        padding: "12px 16px",
                        border: "1px solid var(--bo-border)",
                        borderRadius: isSelf
                          ? "12px 12px 4px 12px"
                          : "12px 12px 12px 4px",
                        background: "var(--bo-inner)",
                        boxShadow: "var(--bo-shadow-xs)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 6,
                        }}
                      >
                        <ProfileAvatar
                          {...(msg.avatarUrl ? { avatarUrl: msg.avatarUrl } : {})}
                          name={msg.sender}
                        />
                        <strong
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: "var(--bo-ink)",
                          }}
                        >
                          {isSelf ? `${msg.sender} (You)` : msg.sender}
                        </strong>
                        <span className="bo-muted" style={{ fontSize: 11.5 }}>
                          {msg.time}
                        </span>
                      </div>

                      <p
                        style={{
                          margin: 0,
                          fontSize: 13.5,
                          lineHeight: 1.5,
                          color: "var(--bo-ink)",
                        }}
                      >
                        {renderMessageBody(msg.body)}
                      </p>

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 6,
                            marginTop: 8,
                          }}
                        >
                          {msg.attachments.map((fileName, fileIdx) => (
                            <span
                              key={`${fileName}-${fileIdx}`}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                padding: "4px 8px",
                                borderRadius: 6,
                                border: "1px solid var(--bo-border)",
                                background: "var(--bo-canvas)",
                                fontSize: 11.5,
                                color: "var(--bo-ink-secondary)",
                              }}
                            >
                              <Icon name="paperclip" size={12} />
                              {fileName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: "relative",
              padding: "12px 20px 16px",
              borderTop: "1px solid var(--bo-border)",
              background: "var(--bo-inner)",
            }}
          >
            {showMentionMenu ? (
              <div
                role="listbox"
                aria-label="Mention suggestions"
                style={{
                  position: "absolute",
                  bottom: "calc(100% + 6px)",
                  left: 20,
                  right: 20,
                  maxWidth: 380,
                  zIndex: 40,
                  padding: 6,
                  borderRadius: "var(--bo-radius-lg)",
                  border: "1px solid var(--bo-border)",
                  background: "var(--bo-panel)",
                  boxShadow: "var(--bo-shadow-lg)",
                  display: "grid",
                  gap: 2,
                }}
              >
                {mentionCandidates.map((candidate, idx) => {
                  const highlighted = idx === safeHighlightIdx;
                  return (
                    <button
                      aria-selected={highlighted}
                      key={candidate.id}
                      onClick={() => applyMention(candidate)}
                      onMouseEnter={() => setMentionHighlightIdx(idx)}
                      role="option"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        width: "100%",
                        padding: "7px 10px",
                        border: "none",
                        borderRadius: "var(--bo-radius-md)",
                        background: highlighted ? "var(--bo-active)" : "transparent",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                      type="button"
                    >
                      {candidate.isAll ? (
                        <span
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 6,
                            background: "var(--bo-blue-soft)",
                            color: "var(--bo-blue)",
                            display: "inline-grid",
                            placeItems: "center",
                            fontSize: 12.5,
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          @
                        </span>
                      ) : (
                        <ProfileAvatar name={candidate.label} />
                      )}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: "var(--bo-ink)",
                          }}
                        >
                          @{candidate.label}
                        </div>
                        <div className="bo-muted" style={{ fontSize: 11 }}>
                          {candidate.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {pendingFiles.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                  marginBottom: 8,
                }}
              >
                {pendingFiles.map((fileName, idx) => (
                  <span
                    key={`${fileName}-${idx}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 8px",
                      borderRadius: 6,
                      border: "1px solid var(--bo-border)",
                      background: "var(--bo-canvas)",
                      fontSize: 11.5,
                      color: "var(--bo-ink)",
                    }}
                  >
                    <Icon name="paperclip" size={12} />
                    <span>{fileName}</span>
                    <button
                      aria-label={`Remove ${fileName}`}
                      onClick={() =>
                        setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      style={{
                        border: "none",
                        background: "transparent",
                        padding: 0,
                        cursor: "pointer",
                        color: "var(--bo-ink-tertiary)",
                        display: "inline-flex",
                      }}
                      type="button"
                    >
                      <Icon name="x" size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <input
              multiple
              onChange={(e) => {
                const names = Array.from(e.target.files ?? []).map((f) => f.name);
                if (names.length > 0) {
                  setPendingFiles((prev) => [...prev, ...names]);
                }
                e.target.value = "";
              }}
              ref={fileInputRef}
              style={{ display: "none" }}
              type="file"
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: 8,
                border: "1px solid var(--bo-border)",
                borderRadius: 10,
                background: "var(--bo-canvas)",
              }}
            >
              <Button
                aria-label="Attach file"
                iconOnly
                leadingIcon="paperclip"
                onClick={() => fileInputRef.current?.click()}
                title="Attach file"
                type="button"
                variant="ghost"
              />
              <Input
                onChange={(e) => {
                  setDraft(e.target.value);
                  setMentionDismissed(false);
                  setMentionHighlightIdx(0);
                }}
                onKeyDown={(e) => {
                  if (showMentionMenu) {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setMentionHighlightIdx(
                        (prev) => (prev + 1) % mentionCandidates.length,
                      );
                      return;
                    }
                    if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setMentionHighlightIdx(
                        (prev) =>
                          (prev - 1 + mentionCandidates.length) %
                          mentionCandidates.length,
                      );
                      return;
                    }
                    if (e.key === "Enter" || e.key === "Tab") {
                      const picked = mentionCandidates[safeHighlightIdx];
                      if (picked) {
                        e.preventDefault();
                        applyMention(picked);
                        return;
                      }
                    }
                    if (e.key === "Escape") {
                      e.preventDefault();
                      setMentionDismissed(true);
                      return;
                    }
                  }
                  if (e.key === "Enter") send();
                }}
                placeholder={`Message ${activeThread.title} (type @ to mention @all or a teammate)...`}
                ref={inputRef}
                style={{ flex: 1 }}
                value={draft}
              />
              <Button onClick={send} variant="primary">
                Send
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Dialog
        description="Create a new conversation while enforcing strict isolation between Internal staff channels and Client Portal threads."
        footer={
          <>
            <Button onClick={() => setNewChannelOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button
              disabled={!channelTitle.trim()}
              onClick={createChannel}
              variant="primary"
            >
              Create conversation
            </Button>
          </>
        }
        onClose={() => setNewChannelOpen(false)}
        open={newChannelOpen}
        title="New Channel or Client Thread"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Conversation visibility (SRS §4.6)">
            <Select
              onChange={(e) =>
                setChannelScope(e.target.value as "Internal" | "Client Portal")
              }
              value={channelScope}
            >
              <option value="Internal">Internal (Staff &amp; Managers only)</option>
              <option value="Client Portal">
                Client Portal (Authorized client contacts)
              </option>
            </Select>
          </Field>
          <Field label="Channel / Client Thread Name">
            <Input
              onChange={(e) => setChannelTitle(e.target.value)}
              placeholder={
                channelScope === "Internal"
                  ? "e.g. corporate-tax-meridian"
                  : "e.g. Client Thread · Meridian Foods"
              }
              value={channelTitle}
            />
          </Field>
        </div>
      </Dialog>
    </main>
  );
}
