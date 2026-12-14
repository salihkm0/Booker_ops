"use client";

import { Button, Dialog, Input } from "@booker-ops/ui";
import { useState } from "react";

const AVATAR_PALETTES = [
  { bg: "#ccfbf1", fg: "#0f766e" },
  { bg: "#e0f2fe", fg: "#0369a1" },
  { bg: "#e0e7ff", fg: "#4338ca" },
  { bg: "#fef3c7", fg: "#b45309" },
  { bg: "#fce7f3", fg: "#be185d" },
  { bg: "#dcfce7", fg: "#15803d" },
];

const ROLE_HINTS = [
  "Senior Accountant",
  "Tax Specialist",
  "Client Manager",
  "Audit Lead",
  "Payroll Specialist",
  "Operations Reviewer",
];

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return h;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z\s]/g, " ").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export function OwnerAvatar({
  name,
  size = "sm",
}: {
  name: string;
  size?: "sm" | "lg";
}) {
  const isUnassigned = !name || name.toLowerCase() === "unassigned";
  const sizeClass = size === "lg" ? " bo-avatar--lg" : "";

  if (isUnassigned) {
    return (
      <span
        aria-hidden="true"
        className={`bo-avatar bo-avatar--unassigned${sizeClass}`}
      >
        ?
      </span>
    );
  }

  const palette = AVATAR_PALETTES[hashName(name) % AVATAR_PALETTES.length]!;
  return (
    <span
      aria-hidden="true"
      className={`bo-avatar${sizeClass}`}
      style={{ background: palette.bg, color: palette.fg }}
    >
      {getInitials(name)}
    </span>
  );
}

export function OwnerCellButton({
  owner,
  editable,
  onClick,
}: {
  owner: string;
  editable: boolean;
  onClick?: () => void;
}) {
  if (!editable) {
    return (
      <span className="bo-owner-static">
        <OwnerAvatar name={owner} />
        <span>{owner}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      className="bo-owner-trigger"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      title={`Reassign ${owner}`}
    >
      <OwnerAvatar name={owner} />
      <span>{owner}</span>
      <svg
        aria-hidden="true"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#94a3b8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
}

export function AssignOwnerDialog({
  open,
  recordLabel,
  currentOwner,
  owners,
  allowUnassigned = false,
  onClose,
  onConfirm,
}: {
  open: boolean;
  recordLabel: string;
  currentOwner: string;
  owners: string[];
  allowUnassigned?: boolean;
  onClose: () => void;
  onConfirm: (nextOwner: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(currentOwner);

  const allOptions = Array.from(
    new Set([
      ...owners,
      ...(currentOwner && currentOwner !== "Unassigned" ? [currentOwner] : []),
      ...(allowUnassigned ? ["Unassigned"] : []),
    ]),
  );

  const filtered = allOptions.filter((name) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <Dialog
      description={`Select a team member to own ${recordLabel}.`}
      footer={
        <>
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          <Button
            onClick={() => {
              onConfirm(selected);
              onClose();
            }}
            variant="primary"
          >
            Save assignment
          </Button>
        </>
      }
      onClose={onClose}
      open={open}
      title="Assign Owner"
    >
      <div style={{ display: "grid", gap: 12 }}>
        <Input
          aria-label="Search team members"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search team member by name..."
          value={search}
        />

        <div className="bo-assign-list" role="listbox" aria-label="Team members">
          {filtered.map((name, idx) => {
            const isSelected = selected === name;
            const role =
              name === "Unassigned"
                ? "Clear current owner"
                : ROLE_HINTS[hashName(name) % ROLE_HINTS.length]!;
            const activeCount =
              name === "Unassigned" ? null : 3 + (hashName(name + idx) % 6);

            return (
              <button
                key={name}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`bo-assign-option${isSelected ? " is-selected" : ""}`}
                onClick={() => setSelected(name)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <OwnerAvatar name={name} size="lg" />
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--bo-ink)",
                      }}
                    >
                      {name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--bo-ink-tertiary)" }}>
                      {role}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {activeCount !== null ? (
                    <span
                      style={{
                        fontSize: 11,
                        color: "var(--bo-ink-secondary)",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {activeCount} active
                    </span>
                  ) : null}
                  {isSelected ? (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#0f766e",
                      }}
                    >
                      Selected
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Dialog>
  );
}
