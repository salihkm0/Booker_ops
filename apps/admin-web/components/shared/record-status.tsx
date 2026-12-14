"use client";

import { Icon } from "@booker-ops/ui";
import { useId, useRef, useState, type CSSProperties } from "react";
import styles from "./record-status.module.css";

export const WORK_STATES = [
  "Pending assignment",
  "In progress",
  "Waiting on client",
  "Under review",
  "Completed",
] as const;

// Each state has a distinct silhouette, so the label remains clear without color.
const symbols = {
  progress: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path fill="currentColor" stroke="none" d="M10 4.7a5.3 5.3 0 0 1 0 10.6Z" />
    </>
  ),
  clientWait: (
    <>
      <path d="M8.5 17.96A8.1 8.1 0 1 1 15 3.63" />
      <path d="m16.7 4.85-3.15.17 2.4-3.2Z" fill="currentColor" strokeWidth=".6" />
      <path
        d="M17.61 7.23a8.1 8.1 0 0 1-6.2 10.75"
        pathLength="51"
        strokeDasharray="1 9"
      />
      <path d="M9.6 4.95v5.3l4.9 2.45" strokeWidth="1.5" />
    </>
  ),
  waiting: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path strokeWidth="2" d="M8 7.4v5.2m4-5.2v5.2" />
    </>
  ),
  expiringSoon: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="M10 5.7V10l3.2 2" />
    </>
  ),
  needsReply: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <g fill="currentColor" stroke="none">
        <circle cx="6.3" cy="10" r="1.15" />
        <circle cx="10" cy="10" r="1.15" />
        <circle cx="13.7" cy="10" r="1.15" />
      </g>
    </>
  ),
  review: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path fill="currentColor" stroke="none" d="M10 10V4.7A5.3 5.3 0 1 1 4.7 10Z" />
    </>
  ),
  pendingUpload: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="M10 11.1V6.4m-2.3 2.3L10 6.4l2.3 2.3M7.8 13.8h4.4" />
    </>
  ),
  overdue: (
    <>
      <path d="M16.9 7a7.5 7.5 0 1 0-5 10.3M10 5.7V10l2.3 1.5M16.5 10.4v3.5" />
      <circle cx="16.5" cy="16.9" r="1" stroke="none" fill="currentColor" />
    </>
  ),
  done: (
    <>
      <circle cx="10" cy="10" r="8.2" fill="currentColor" stroke="none" />
      <path d="m6.4 10 2.3 2.4 4.9-5" stroke="white" strokeWidth="1.8" />
    </>
  ),
  active: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <circle cx="10" cy="10" r="2.6" fill="currentColor" stroke="none" />
    </>
  ),
  renewal: (
    <>
      <path d="M17.6 9.9A7.6 7.6 0 1 1 15.59 4.85" />
      <path d="M17.25 6.75 13.4 5.55 16.65 2.6Z" fill="currentColor" strokeWidth=".6" />
    </>
  ),
  needsDocs: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="M7 6h3.6L13 8.4V14H7ZM10.6 6v2.4H13" />
    </>
  ),
  pending: <circle cx="10" cy="10" r="7.4" strokeDasharray="2.1 3.07" />,
  open: <circle cx="10" cy="10" r="7.4" />,
  newLead: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="M10 6.5v7M6.5 10h7" />
    </>
  ),
  qualified: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="M10 5.9 14.1 10 10 14.1 5.9 10Z" />
    </>
  ),
  proposalSent: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="M7 13l6-6M7.8 7H13v5.2" />
    </>
  ),
  sent: <path d="m2 8.7 16-6.6-5.9 15.8-3.2-6.3L2 8.7Zm6.9 2.9 4.3-4.4" />,
  blocked: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M6.5 10h7" strokeWidth="2" />
    </>
  ),
  rejected: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="m7.4 7.4 5.2 5.2m0-5.2-5.2 5.2" />
    </>
  ),
  warning: (
    <>
      <path d="M8.7 3.8a1.5 1.5 0 0 1 2.6 0l6.6 11.4a1.4 1.4 0 0 1-1.2 2.1H3.3a1.4 1.4 0 0 1-1.2-2.1Z" />
      <path d="M10 8v3.4m0 2.6v.1" strokeWidth="1.9" />
    </>
  ),
  received: (
    <path d="M10 2v9m-3-3 3 3 3-3M6.3 5H4.7L2 12v5h16v-5l-2.7-7h-1.6M2 12h4l1.5 2h5l1.5-2h4" />
  ),
  ready: (
    <>
      <circle cx="10" cy="10" r="7.6" />
      <path d="m6.8 10 2.1 2.1 4.3-4.3" />
    </>
  ),
};
const groups: [keyof typeof symbols, string, string[]][] = [
  ["progress", "blue", ["In progress"]],
  ["renewal", "blue", ["Onboarding renewal"]],
  ["review", "teal", ["Under review", "Almost ready"]],
  ["review", "amber", ["Pending review"]],
  ["clientWait", "amber", ["Waiting on client"]],
  ["expiringSoon", "amber", ["Expiring soon"]],
  ["needsReply", "amber", ["Needs reply"]],
  ["needsDocs", "amber", ["Needs docs"]],
  ["pendingUpload", "amber", ["Pending upload"]],
  ["waiting", "amber", ["Awaiting client", "Pending sign-off"]],
  ["overdue", "red", ["Overdue", "Expired"]],
  [
    "done",
    "green",
    ["Completed", "Done", "Verified", "Published", "Success", "Acknowledged"],
  ],
  ["ready", "green", ["Ready", "Ready for work", "Valid", "Renewed", "Latest", "Won"]],
  ["active", "green", ["Active"]],
  ["newLead", "blue", ["New Lead"]],
  ["qualified", "teal", ["Qualified"]],
  ["proposalSent", "blue", ["Proposal Sent"]],
  ["open", "blue", ["Open"]],
  ["sent", "blue", ["Invited"]],
  ["blocked", "red", ["Blocked"]],
  ["rejected", "red", ["Rejected", "Lost"]],
  ["warning", "red", ["Escalated", "Action needed"]],
  ["warning", "amber", ["Warnings"]],
  ["received", "blue", ["Received"]],
];

export function StatusLabel({ value }: { value: string }) {
  const [symbol, tone] = groups.find(([, , values]) => values.includes(value)) ?? [
    "pending",
    "gray",
  ];
  return (
    <span className={styles.status} data-tone={tone}>
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {symbols[symbol]}
      </svg>
      {value}
    </span>
  );
}

// The surrounding row can open details. This cell is always inert and selectable.
export function StatusCell({ value }: { value: string }) {
  return (
    <td className={styles.cell} onClick={(event) => event.stopPropagation()}>
      <StatusLabel value={value} />
    </td>
  );
}

// Compact fields for individual steps inside the onboarding draft.
export function DraftStatus<T extends string>({
  value,
  options,
  label,
  onChange,
}: {
  value: T;
  options: readonly T[];
  label: string;
  onChange: (next: T) => void;
}) {
  return (
    <label className={styles.draft}>
      <StatusLabel value={value} />
      <Icon name="chevron-down" size={13} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StatusEditor<T extends string>({
  value,
  options,
  onApply,
  label = "Status",
}: {
  value: string;
  options: readonly T[];
  onApply: (value: T) => void;
  label?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<T | undefined>();
  const selectedIndex = options.findIndex((option) => option === (draft ?? value));
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  function closeEditor() {
    setEditing(false);
    setDraft(undefined);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div
      className={styles.editor}
      onKeyDown={(event) => {
        if (editing && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          closeEditor();
        }
      }}
    >
      <div className={styles.header}>
        <div>
          <span className={styles.caption}>{label}</span>
          <span className={styles.status} aria-live="polite">
            {value}
          </span>
        </div>
        <button
          type="button"
          className={styles.change}
          ref={trigger}
          aria-controls={id}
          aria-expanded={editing}
          aria-label={"Change " + label.toLowerCase()}
          onClick={() => {
            if (editing) closeEditor();
            else setEditing(true);
          }}
        >
          Change <Icon name="chevron-down" size={14} />
        </button>
      </div>
      <div id={id} className={styles.reveal} inert={!editing} aria-hidden={!editing}>
        <div className={styles.clip}>
          <div className={styles.form}>
            <div role="radiogroup" aria-label={label} className={styles.options}>
              {selectedIndex >= 0 && (
                <span
                  aria-hidden="true"
                  className={styles.selection}
                  style={
                    {
                      "--index": selectedIndex,
                      "--column": selectedIndex % 2,
                      "--row": Math.floor(selectedIndex / 2),
                    } as CSSProperties
                  }
                />
              )}
              {options.map((option, index) => (
                <label className={styles.option} key={option}>
                  <input
                    type="radio"
                    name={id}
                    value={option}
                    checked={index === selectedIndex}
                    onChange={() => setDraft(option)}
                  />
                  <span className={styles.status}>{option}</span>
                </label>
              ))}
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={closeEditor}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.apply}
                disabled={!draft || draft === value}
                onClick={() => {
                  if (draft && draft !== value) onApply(draft);
                  closeEditor();
                }}
              >
                Apply change
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
