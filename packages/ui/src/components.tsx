"use client";

import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentPropsWithRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEventHandler,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

export type IconName =
  | "grid"
  | "users"
  | "user"
  | "briefcase"
  | "file"
  | "calendar"
  | "message"
  | "settings"
  | "chart"
  | "bell"
  | "search"
  | "plus"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "building"
  | "check"
  | "clock"
  | "alert"
  | "download"
  | "filter"
  | "more"
  | "arrow-up-right"
  | "inbox"
  | "clipboard"
  | "shield"
  | "wallet"
  | "folder"
  | "menu"
  | "x"
  | "sparkles"
  | "meta"
  | "upload"
  | "paperclip";

const iconPaths: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  message: (
    <>
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 4 3 6-7" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  building: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 21V9h6v12M7 7h.01M17 7h.01M7 12h.01M17 12h.01" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  alert: (
    <>
      <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
    </>
  ),
  filter: (
    <>
      <path d="M4 7h16M7 12h10M10 17h4" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M7 17 17 7M7 7h10v10" />
    </>
  ),
  inbox: (
    <>
      <path d="M4 4h16l2 11h-6l-2 3h-4l-2-3H2z" />
      <path d="M2 15h6l2 3h4l2-3h6" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 8h18M16 14h.01" />
    </>
  ),
  folder: (
    <>
      <path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
  x: (
    <>
      <path d="m18 6-12 12M6 6l12 12" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 20h16" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
    </>
  ),
  meta: (
    <>
      <path d="M6.6 6.5c-2.6 0-4.6 2.8-4.6 5.9 0 2.6 1.5 4.6 3.7 4.6 1.8 0 3.1-1.3 4.9-4.3l1.4-2.3 1.4 2.3c1.8 3 3.1 4.3 4.9 4.3 2.2 0 3.7-2 3.7-4.6 0-3.1-2-5.9-4.6-5.9-1.9 0-3.3 1.3-5.4 4.6-2.1-3.3-3.5-4.6-5.4-4.6Z" />
    </>
  ),
  paperclip: (
    <>
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </>
  ),
};

export function Icon({
  name,
  size = 16,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <span className={`bo-icon ${className ?? ""}`} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {iconPaths[name]}
      </svg>
    </span>
  );
}

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  iconOnly?: boolean;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
};
export function Button({
  variant = "secondary",
  size = "md",
  iconOnly = false,
  leadingIcon,
  trailingIcon,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`bo-button ${variant === "primary" ? "bo-button-primary" : variant === "ghost" ? "bo-button-ghost" : variant === "danger" ? "bo-button-danger" : ""} ${size === "sm" ? "bo-button-sm" : ""} ${iconOnly ? "bo-button-icon" : ""} ${className}`}
      {...props}
    >
      {leadingIcon && <Icon name={leadingIcon} />}
      {children}
      {trailingIcon && <Icon name={trailingIcon} />}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "green" | "amber" | "violet" | "rose" | "danger";
  className?: string;
}) {
  return (
    <span
      className={`bo-badge ${tone !== "neutral" ? `bo-badge-${tone}` : ""} ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <section className={`bo-panel ${className}`} {...props}>
      {children}
    </section>
  );
}
export function CardHeader({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`bo-panel-header ${className}`} {...props}>
      {children}
    </div>
  );
}
export function CardBody({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`bo-panel-body ${className}`} {...props}>
      {children}
    </div>
  );
}
export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "blue",
  onClick,
  active = false,
}: {
  label: string;
  value: string;
  detail?: ReactNode;
  icon?: IconName;
  tone?: "blue" | "green" | "amber" | "violet";
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <Card
      aria-pressed={onClick ? active : undefined}
      className={`${onClick ? "bo-stat-clickable" : ""} ${active ? "bo-stat-active" : ""}`}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <CardHeader>
        <span className="bo-panel-title">
          {icon && <Icon name={icon} />}
          {label}
        </span>
      </CardHeader>
      <CardBody className="bo-stat">
        <div className="bo-stat-value">{value}</div>
        {detail && (
          <div className="bo-stat-foot">
            <Badge tone={tone}>{detail}</Badge>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
export function Progress({
  value,
  tone = "blue",
  label,
  className,
  barStyle,
}: {
  value: number;
  tone?: "blue" | "green" | "amber" | "violet";
  label?: string;
  className?: string;
  barStyle?: CSSProperties;
}) {
  return (
    <div
      className={`bo-progress ${className ?? ""}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <span
        style={{
          ...barStyle,
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: `var(--bo-${tone})`,
        }}
      />
    </div>
  );
}
export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={`bo-avatar ${size === "sm" ? "bo-avatar-sm" : size === "lg" ? "bo-avatar-lg" : ""}`}
      aria-label={initials}
    >
      {initials}
    </span>
  );
}
export function Input(props: ComponentPropsWithRef<"input">) {
  return <input {...props} className={`bo-input ${props.className ?? ""}`} />;
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`bo-select ${props.className ?? ""}`} />;
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`bo-textarea ${props.className ?? ""}`} />;
}
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="bo-field">
      <span className="bo-label">{label}</span>
      {children}
      {hint && (
        <span className="bo-muted" style={{ fontSize: 11 }}>
          {hint}
        </span>
      )}
    </label>
  );
}
export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <label
      className="bo-checkbox"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
        fontSize: 12.5,
      }}
    >
      <input
        aria-label={ariaLabel}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
        style={{
          width: 15,
          height: 15,
          margin: 0,
          accentColor: "var(--bo-blue)",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
}
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
      className="bo-switch-row"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        border: 0,
        background: "transparent",
        padding: 0,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
        fontSize: 12.5,
        color: "var(--bo-ink)",
      }}
    >
      <span
        style={{
          position: "relative",
          width: 34,
          height: 20,
          borderRadius: 999,
          padding: 2,
          background: checked ? "var(--bo-blue)" : "var(--bo-border-strong)",
          display: "inline-flex",
          alignItems: "center",
          transition: "background 180ms ease",
        }}
      >
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 2px rgb(0 0 0 / 20%)",
            transform: `translateX(${checked ? 14 : 0}px)`,
            transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </span>
      {label ? <span>{label}</span> : null}
    </button>
  );
}
export function Divider() {
  return <div className="bo-divider" role="separator" />;
}
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="bo-page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="bo-page-actions">{actions}</div>}
    </header>
  );
}
export function EmptyState({
  title,
  description,
  icon = "inbox",
  action,
}: {
  title: string;
  description: string;
  icon?: IconName;
  action?: ReactNode;
}) {
  return (
    <div className="bo-empty">
      <div className="bo-empty-icon">
        <Icon name={icon} size={20} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  );
}

export function Tabs({
  items,
  value,
  onChange,
}: {
  items: { label: string; value: string; count?: number }[];
  value?: string;
  onChange?: (value: string) => void;
}) {
  const [active, setActive] = useState(value ?? items[0]?.value ?? "");
  const current = value ?? active;
  return (
    <div
      role="tablist"
      style={{
        display: "flex",
        gap: 4,
        borderBottom: "1px solid var(--bo-border)",
        overflowX: "auto",
      }}
    >
      {items.map((item) => {
        const selected = current === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            className={`bo-tab ${selected ? "bo-tab-active" : ""}`}
            aria-selected={selected}
            onClick={() => {
              setActive(item.value);
              onChange?.(item.value);
            }}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="bo-tab-count">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Sparkline({
  values,
  color = "var(--bo-blue)",
  width = 112,
  height = 34,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = max - min || 1;
  const points = values.map(
    (value, index) =>
      `${(index / Math.max(values.length - 1, 1)) * width},${height - 3 - ((value - min) / range) * (height - 7)}`,
  );
  return (
    <svg
      role="img"
      aria-label="Trend sparkline"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LineChart({
  series,
  labels,
  height = 200,
}: {
  series: { label: string; values: number[]; color?: string }[];
  labels?: string[];
  height?: number;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedSeries, setFocusedSeries] = useState<string | null>(null);
  const all = series.flatMap((item) => item.values);
  const rawMax = Math.max(...all, 1);
  const niceStep = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const niceMax = Math.ceil(rawMax / (niceStep / 2)) * (niceStep / 2);
  const min = 0;
  const range = niceMax - min || 1;

  const pointCount = Math.max(
    labels?.length ?? 0,
    ...series.map((s) => s.values.length),
    2,
  );
  const plotHeight = Math.max(height - 32, 120);
  const svgW = 600;
  const svgH = 160;

  const xPct = (index: number) =>
    pointCount <= 1 ? 50 : (index / (pointCount - 1)) * 100;
  const yPct = (value: number) => 100 - ((value - min) / range) * 100;

  const getColor = (item: { color?: string }, index: number) =>
    item.color ?? (index === 0 ? "var(--bo-blue)" : "var(--bo-violet)");

  const pathFor = (values: number[]) =>
    values
      .map((value, index) => {
        const x = (index / Math.max(values.length - 1, 1)) * svgW;
        const y = svgH - ((value - min) / range) * svgH;
        return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");

  const areaFor = (values: number[]) => {
    if (values.length === 0) return "";
    return `${pathFor(values)} L${svgW} ${svgH} L0 ${svgH} Z`;
  };

  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(min + range * ratio));

  return (
    <div style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {series.map((item, index) => {
            const color = getColor(item, index);
            const latest = item.values[item.values.length - 1];
            const isSelected = focusedSeries === item.label;
            const isDimmed = focusedSeries !== null && !isSelected;
            return (
              <button
                key={item.label}
                onClick={() =>
                  setFocusedSeries((prev) => (prev === item.label ? null : item.label))
                }
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "3px 8px",
                  border: 0,
                  borderRadius: "var(--bo-radius-xs)",
                  background: isSelected ? "var(--bo-muted-surface)" : "transparent",
                  fontSize: 12,
                  color: isSelected ? "var(--bo-ink)" : "var(--bo-ink-secondary)",
                  opacity: isDimmed ? 0.48 : 1,
                  cursor: "pointer",
                  transition: "background 150ms ease, opacity 160ms ease",
                }}
                title="Click to highlight series"
                type="button"
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: color,
                  }}
                />
                <span>{item.label}</span>
                {latest !== undefined && (
                  <strong style={{ color: "var(--bo-ink)", fontWeight: 600 }}>
                    {latest}
                  </strong>
                )}
              </button>
            );
          })}
        </div>
        {hoveredIndex !== null && labels?.[hoveredIndex] && (
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: "var(--bo-ink-secondary)",
            }}
          >
            {labels[hoveredIndex]}:{" "}
            {series.map((s) => `${s.label} ${s.values[hoveredIndex] ?? "—"}`).join(" · ")}
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "stretch" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: plotHeight,
            paddingRight: 4,
            fontSize: 11,
            color: "var(--bo-ink-tertiary)",
            fontVariantNumeric: "tabular-nums",
            textAlign: "right",
            userSelect: "none",
          }}
        >
          {yTicks.map((tick, idx) => (
            <span key={idx} style={{ lineHeight: 1 }}>
              {tick}
            </span>
          ))}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              position: "relative",
              height: plotHeight,
              width: "100%",
            }}
          >
            <svg
              role="img"
              aria-label="Trend chart"
              viewBox={`0 0 ${svgW} ${svgH}`}
              preserveAspectRatio="none"
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                overflow: "visible",
              }}
            >
              <defs>
                {series.map((item, index) => {
                  const color = getColor(item, index);
                  const gradId = `bo-line-grad-${index}`;
                  return (
                    <linearGradient key={gradId} id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity="0.16" />
                      <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                  );
                })}
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
                <line
                  key={ratio}
                  x1={0}
                  y1={svgH * ratio}
                  x2={svgW}
                  y2={svgH * ratio}
                  stroke="var(--bo-chart-grid)"
                  strokeDasharray="3 4"
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              {series.map((item, index) => {
                const isDimmed = focusedSeries !== null && focusedSeries !== item.label;
                return (
                  <path
                    key={`${item.label}-area`}
                    d={areaFor(item.values)}
                    fill={`url(#bo-line-grad-${index})`}
                    style={{
                      opacity: isDimmed ? 0.12 : 1,
                      transition: "opacity 180ms ease",
                    }}
                  />
                );
              })}

              {series.map((item, index) => {
                const isSelected = focusedSeries === item.label;
                const isDimmed = focusedSeries !== null && !isSelected;
                return (
                  <path
                    key={item.label}
                    d={pathFor(item.values)}
                    fill="none"
                    stroke={getColor(item, index)}
                    strokeWidth={isSelected ? "2.8" : "2.2"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    style={{
                      opacity: isDimmed ? 0.22 : 1,
                      transition: "opacity 180ms ease, stroke-width 160ms ease",
                    }}
                  />
                );
              })}
            </svg>

            {hoveredIndex !== null && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${xPct(hoveredIndex)}%`,
                  width: 1,
                  background: "var(--bo-border-strong, var(--bo-border))",
                  pointerEvents: "none",
                }}
              />
            )}

            {series.map((item, sIdx) => {
              const color = getColor(item, sIdx);
              const isDimmed = focusedSeries !== null && focusedSeries !== item.label;
              return item.values.map((val, pIdx) => {
                const isActive = hoveredIndex === pIdx;
                return (
                  <span
                    key={`${item.label}-${pIdx}`}
                    style={{
                      position: "absolute",
                      left: `${xPct(pIdx)}%`,
                      top: `${yPct(val)}%`,
                      transform: "translate(-50%, -50%)",
                      width: isActive ? 10 : 7,
                      height: isActive ? 10 : 7,
                      borderRadius: "50%",
                      background: isActive ? color : "var(--bo-inner)",
                      border: `2px solid ${color}`,
                      pointerEvents: "none",
                      opacity: isDimmed ? 0.22 : 1,
                      transition:
                        "width 120ms ease, height 120ms ease, opacity 180ms ease",
                    }}
                  />
                );
              });
            })}

            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                gridTemplateColumns: `repeat(${pointCount}, minmax(0, 1fr))`,
              }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {Array.from({ length: pointCount }).map((_, idx) => (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  style={{ height: "100%", cursor: "crosshair" }}
                />
              ))}
            </div>
          </div>

          {labels && labels.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 8,
                fontSize: 11,
                color: "var(--bo-ink-tertiary)",
              }}
            >
              {labels.map((label, index) => (
                <span
                  key={`${label}-${index}`}
                  style={{
                    fontWeight: hoveredIndex === index ? 600 : 400,
                    color:
                      hoveredIndex === index ? "var(--bo-ink)" : "var(--bo-ink-tertiary)",
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
  size = 150,
  selectedSegment,
  onSelectSegment,
}: {
  segments: { label: string; value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
  size?: number;
  selectedSegment?: string | null;
  onSelectSegment?: (label: string | null) => void;
}) {
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [pinnedLabel, setPinnedLabel] = useState<string | null>(null);

  const effectivePinned = selectedSegment !== undefined ? selectedSegment : pinnedLabel;

  function toggleSegment(label: string) {
    const next = effectivePinned === label ? null : label;
    if (selectedSegment === undefined) {
      setPinnedLabel(next);
    }
    onSelectSegment?.(next);
  }

  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  let runningOffset = 0;
  const arcs = segments.map((segment) => {
    const length = (segment.value / total) * circumference;
    const arc = { ...segment, length, offset: runningOffset };
    runningOffset += length;
    return arc;
  });

  const activeLabel = hoveredLabel ?? effectivePinned;
  const activeSegment = activeLabel
    ? (arcs.find((a) => a.label === activeLabel) ?? null)
    : null;
  const displayValue = activeSegment
    ? `${Math.round((activeSegment.value / total) * 100)}%`
    : centerValue;
  const displayLabel = activeSegment ? activeSegment.label : centerLabel;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
      <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
        <svg
          role="img"
          aria-label={`${centerValue} ${centerLabel}`}
          viewBox="0 0 100 100"
          width="100%"
          height="100%"
          style={{ transform: "rotate(-90deg)", overflow: "visible" }}
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--bo-muted-surface)"
            strokeWidth="12"
          />
          {arcs.map((segment) => {
            const isSelected = activeLabel === segment.label;
            const isDimmed = activeLabel !== null && !isSelected;
            return (
              <circle
                key={segment.label}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={isSelected ? "15" : "12"}
                strokeDasharray={`${segment.length} ${circumference}`}
                strokeDashoffset={-segment.offset}
                strokeLinecap="butt"
                onClick={() => toggleSegment(segment.label)}
                onMouseEnter={() => setHoveredLabel(segment.label)}
                onMouseLeave={() => setHoveredLabel(null)}
                style={{
                  cursor: "pointer",
                  opacity: isDimmed ? 0.34 : 1,
                  transition: "stroke-width 180ms ease, opacity 180ms ease",
                }}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: "18%",
            padding: "0 4px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <strong
            style={{
              fontSize: displayValue.length > 9 ? 15 : displayValue.length > 6 ? 18 : 22,
              letterSpacing: -0.4,
              lineHeight: 1.15,
              maxWidth: "100%",
              wordBreak: "break-word",
            }}
          >
            {displayValue}
          </strong>
          <span className="bo-muted" style={{ fontSize: 10 }}>
            {displayLabel}
          </span>
        </div>
      </div>
      <div style={{ display: "grid", gap: 4, flex: 1, minWidth: 120 }}>
        {segments.map((segment) => {
          const isSelected = activeLabel === segment.label;
          const isDimmed = activeLabel !== null && !isSelected;
          return (
            <button
              key={segment.label}
              onClick={() => toggleSegment(segment.label)}
              onMouseEnter={() => setHoveredLabel(segment.label)}
              onMouseLeave={() => setHoveredLabel(null)}
              type="button"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                padding: "4px 6px",
                border: 0,
                borderRadius: "var(--bo-radius-xs)",
                background: isSelected ? "var(--bo-muted-surface)" : "transparent",
                fontSize: 11,
                cursor: "pointer",
                opacity: isDimmed ? 0.52 : 1,
                transition: "background 150ms ease, opacity 160ms ease",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  color: isSelected ? "var(--bo-ink)" : "var(--bo-ink-secondary)",
                  fontWeight: isSelected ? 600 : 400,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 2,
                    background: segment.color,
                  }}
                />
                {segment.label}
              </span>
              <strong>{Math.round((segment.value / total) * 100)}%</strong>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function useModalScrollLock(open: boolean) {
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const root = document.documentElement;
    const nextCount = Number(root.dataset.boModalCount ?? "0") + 1;
    root.dataset.boModalCount = String(nextCount);
    root.dataset.boModalOpen = "true";
    return () => {
      const remaining = Math.max(0, Number(root.dataset.boModalCount ?? "1") - 1);
      if (remaining === 0) {
        delete root.dataset.boModalCount;
        delete root.dataset.boModalOpen;
      } else {
        root.dataset.boModalCount = String(remaining);
      }
    };
  }, [open]);
}

export function Drawer({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useModalScrollLock(open);
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="bo-overlay-fade"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 110,
        background: "rgb(20 21 24 / 34%)",
        display: "flex",
        justifyContent: "flex-end",
        overscrollBehavior: "contain",
      }}
    >
      <aside
        className="bo-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          width: "min(520px,100%)",
          height: "100%",
          background: "var(--bo-panel)",
          boxShadow: "var(--bo-shadow-lg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <CardHeader>
          <strong style={{ fontSize: 15 }}>{title}</strong>
          <Button iconOnly leadingIcon="x" aria-label="Close drawer" onClick={onClose} />
        </CardHeader>
        <div
          style={{
            padding: 16,
            overflowY: "auto",
            overscrollBehavior: "contain",
            flex: 1,
          }}
        >
          {children}
        </div>
        {footer && (
          <div
            style={{
              padding: 14,
              borderTop: "1px solid var(--bo-border)",
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}

export function Dialog({
  open,
  title,
  description,
  maxWidth = 560,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: string;
  maxWidth?: number;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useModalScrollLock(open);
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="bo-overlay-fade"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "grid",
        placeItems: "center",
        padding: 20,
        background: "rgb(20 21 24 / 42%)",
        backdropFilter: "blur(3px)",
        overscrollBehavior: "contain",
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bo-dialog-title"
        className="bo-panel bo-dialog-panel"
        style={{
          width: `min(${maxWidth}px, 100%)`,
          maxHeight: "calc(100dvh - 40px)",
          display: "flex",
          flexDirection: "column",
          background: "var(--bo-panel)",
          boxShadow: "var(--bo-shadow-lg)",
        }}
      >
        <CardHeader>
          <div>
            <div id="bo-dialog-title" style={{ fontSize: 15, fontWeight: 600 }}>
              {title}
            </div>
            {description && (
              <div className="bo-muted" style={{ fontSize: 11, marginTop: 3 }}>
                {description}
              </div>
            )}
          </div>
          <Button iconOnly leadingIcon="x" aria-label="Close dialog" onClick={onClose} />
        </CardHeader>
        <CardBody
          style={{
            overflowY: "auto",
            overscrollBehavior: "contain",
            flex: 1,
          }}
        >
          {children}
        </CardBody>
        {footer && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              padding: "12px 16px",
              borderTop: "1px solid var(--bo-border)",
              flexShrink: 0,
            }}
          >
            {footer}
          </div>
        )}
      </section>
    </div>
  );
}

export type NavChildItem = {
  label: string;
  href: string;
  count?: string;
};

export type NavItem = {
  label: string;
  href: string;
  icon: IconName;
  count?: string;
  active?: boolean;
  children?: NavChildItem[];
};
export type NavSection = { label?: string; items: NavItem[] };
export type FirmOption = {
  id: string;
  name: string;
  region: string;
};

export function WorkspaceShell({
  appName,
  sections,
  currentPath,
  onNavigate,
  children,
  user = "Operations Admin",
  role = "Administrator",
  userInitials,
  breadcrumb = "Workspace",
  firms,
  activeFirmId,
  onSelectFirm,
  searchValue,
  onSearchChange,
  onSearchKeyDown,
  searchPlaceholder = "Search clients, work, documents... (Ctrl+K)",
  searchPopover,
  onCalendarClick,
  notificationsCount,
  onNotificationsClick,
  onUserClick,
  collapsibleSections = false,
}: {
  appName: string;
  sections: NavSection[];
  currentPath?: string;
  onNavigate?: (href: string) => void;
  children: ReactNode;
  user?: string;
  role?: string;
  userInitials?: string;
  breadcrumb?: string;
  firms?: FirmOption[];
  activeFirmId?: string;
  onSelectFirm?: (firmId: string) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  searchPlaceholder?: string;
  searchPopover?: ReactNode;
  onCalendarClick?: () => void;
  notificationsCount?: number;
  onNotificationsClick?: () => void;
  onUserClick?: () => void;
  /** Enables collapsible labelled navigation sections for this workspace shell. */
  collapsibleSections?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [firmMenuOpen, setFirmMenuOpen] = useState(false);
  const [expandedNav, setExpandedNav] = useState<Record<string, boolean>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const currentFirm = firms?.find((f) => f.id === activeFirmId) ??
    firms?.[0] ?? {
      id: "uae",
      name: "Booker Ops",
      region: "Firm workspace · UAE",
    };
  const derivedInitials =
    userInitials ??
    (user
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") ||
      "OA");

  return (
    <div className={`bo-shell ${mobileOpen ? "bo-shell-mobile-open" : ""}`}>
      {mobileOpen ? (
        <div
          aria-hidden="true"
          className="bo-mobile-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <aside className={`bo-sidebar ${mobileOpen ? "bo-sidebar-open" : ""}`}>
        <div className="bo-brand">
          <span className="bo-brand-word">
            Booker <span className="bo-brand-accent">OS</span>
          </span>
          {mobileOpen ? (
            <Button
              aria-label="Close navigation"
              className="bo-mobile-close-btn"
              iconOnly
              leadingIcon="x"
              onClick={() => setMobileOpen(false)}
              size="sm"
              style={{ marginLeft: "auto" }}
              variant="ghost"
            />
          ) : null}
        </div>
        <div className="bo-org-slot">
          <div className={`bo-org-box ${firmMenuOpen ? "bo-org-box-open" : ""}`}>
            <button
              aria-expanded={firmMenuOpen}
              className="bo-org-switcher"
              onClick={() => {
                if (firms && firms.length > 0) {
                  setFirmMenuOpen((v) => !v);
                }
              }}
              type="button"
            >
              <span className="bo-org-icon">
                <Icon name="building" size={18} />
              </span>
              <span className="bo-org-copy bo-firm-swap" key={currentFirm.id}>
                <strong>{currentFirm.name}</strong>
                <span>{currentFirm.region}</span>
              </span>
              <span
                className="bo-org-chevron"
                style={{
                  display: "inline-flex",
                  color: "var(--bo-ink-tertiary)",
                  transform: firmMenuOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <Icon name="chevron-down" />
              </span>
            </button>

            {firms && firms.length > 0 ? (
              <div
                aria-hidden={!firmMenuOpen}
                className={`bo-org-collapse ${firmMenuOpen ? "bo-org-collapse-open" : ""}`}
              >
                <div className="bo-org-collapse-inner" role="menu">
                  <div className="bo-org-list">
                    {firms.map((firm, index) => {
                      const selected = firm.id === currentFirm.id;
                      return (
                        <button
                          aria-checked={selected}
                          className={`bo-org-option ${selected ? "bo-org-option-active" : ""}`}
                          key={firm.id}
                          onClick={() => {
                            onSelectFirm?.(firm.id);
                            setFirmMenuOpen(false);
                          }}
                          role="menuitemradio"
                          style={{
                            transitionDelay: firmMenuOpen ? `${index * 35}ms` : "0ms",
                          }}
                          tabIndex={firmMenuOpen ? 0 : -1}
                          type="button"
                        >
                          <span className="bo-org-copy">
                            <strong>{firm.name}</strong>
                            <span>{firm.region}</span>
                          </span>
                          {selected ? (
                            <span className="bo-org-check">
                              <Icon name="check" size={14} />
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <nav className="bo-nav" aria-label="Main navigation">
          {sections.map((section, index) => {
            const sectionId = `bo-nav-section-${index}`;
            const isCollapsibleSection = Boolean(collapsibleSections && section.label);
            const sectionExpanded =
              !isCollapsibleSection || !collapsedSections[sectionId];

            return (
              <div key={`${section.label ?? "main"}-${index}`}>
                {section.label && collapsibleSections ? (
                  <button
                    aria-controls={`${sectionId}-content`}
                    aria-expanded={sectionExpanded}
                    aria-label={`${section.label} navigation section`}
                    className="bo-nav-section bo-nav-section-toggle"
                    onClick={() =>
                      setCollapsedSections((previous) => ({
                        ...previous,
                        [sectionId]: !previous[sectionId],
                      }))
                    }
                    type="button"
                  >
                    <span>{section.label}</span>
                    <span
                      aria-hidden="true"
                      className="bo-nav-section-chevron"
                      style={{
                        transform: sectionExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    >
                      <Icon name="chevron-down" size={13} />
                    </span>
                  </button>
                ) : section.label ? (
                  <div className="bo-nav-section">{section.label}</div>
                ) : null}

                <div
                  aria-hidden={isCollapsibleSection ? !sectionExpanded : undefined}
                  className={
                    isCollapsibleSection
                      ? `bo-nav-section-content${
                          sectionExpanded ? "" : " bo-nav-section-content-closed"
                        }`
                      : undefined
                  }
                  id={isCollapsibleSection ? `${sectionId}-content` : undefined}
                  inert={isCollapsibleSection ? !sectionExpanded : undefined}
                >
                  <div
                    className={
                      isCollapsibleSection ? "bo-nav-section-content-inner" : undefined
                    }
                  >
                    <div
                      className={
                        isCollapsibleSection ? "bo-nav-section-items" : undefined
                      }
                    >
                      {section.items.map((item) => {
                        if (item.children && item.children.length > 0) {
                          const hasActiveChild = item.children.some(
                            (child) =>
                              child.href === currentPath ||
                              Boolean(currentPath?.startsWith(`${child.href}/`)) ||
                              (child.href === "/team" && currentPath === "/roles"),
                          );
                          const isOpen = expandedNav[item.href] ?? hasActiveChild;
                          return (
                            <div key={item.href} className="bo-nav-group">
                              <button
                                aria-expanded={isOpen}
                                className={`bo-nav-link bo-nav-group-btn ${
                                  hasActiveChild ? "bo-nav-link-parent-active" : ""
                                }`}
                                onClick={() =>
                                  setExpandedNav((prev) => ({
                                    ...prev,
                                    [item.href]: !isOpen,
                                  }))
                                }
                                type="button"
                              >
                                <Icon name={item.icon} />
                                <span className="bo-nav-label">{item.label}</span>
                                <span
                                  className="bo-nav-chevron"
                                  style={{
                                    marginLeft: "auto",
                                    display: "inline-flex",
                                    color: "var(--bo-ink-tertiary)",
                                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                                    transition:
                                      "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                                  }}
                                >
                                  <Icon name="chevron-down" size={14} />
                                </span>
                              </button>
                              <div
                                aria-hidden={!isOpen}
                                className={`bo-nav-collapse ${
                                  isOpen ? "bo-nav-collapse-open" : ""
                                }`}
                              >
                                <div className="bo-nav-collapse-inner">
                                  <div className="bo-nav-sublist">
                                    {item.children.map((child) => {
                                      const childActive =
                                        currentPath === child.href ||
                                        (child.href === "/team" &&
                                          currentPath === "/roles");
                                      return (
                                        <a
                                          key={child.href}
                                          className="bo-nav-sublink"
                                          href={child.href}
                                          aria-current={childActive ? "page" : undefined}
                                          tabIndex={isOpen ? 0 : -1}
                                          onClick={
                                            onNavigate
                                              ? (event) => {
                                                  if (
                                                    event.defaultPrevented ||
                                                    event.button !== 0 ||
                                                    event.metaKey ||
                                                    event.ctrlKey ||
                                                    event.shiftKey ||
                                                    event.altKey
                                                  ) {
                                                    return;
                                                  }
                                                  event.preventDefault();
                                                  setMobileOpen(false);
                                                  onNavigate(child.href);
                                                }
                                              : () => setMobileOpen(false)
                                          }
                                        >
                                          <span>{child.label}</span>
                                          {child.count ? (
                                            <span className="bo-nav-count">
                                              {child.count}
                                            </span>
                                          ) : null}
                                        </a>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <a
                            key={item.href}
                            className="bo-nav-link"
                            href={item.href}
                            aria-current={
                              item.active || currentPath === item.href
                                ? "page"
                                : undefined
                            }
                            onClick={
                              onNavigate
                                ? (event) => {
                                    if (
                                      event.defaultPrevented ||
                                      event.button !== 0 ||
                                      event.metaKey ||
                                      event.ctrlKey ||
                                      event.shiftKey ||
                                      event.altKey
                                    ) {
                                      return;
                                    }
                                    event.preventDefault();
                                    setMobileOpen(false);
                                    onNavigate(item.href);
                                  }
                                : () => setMobileOpen(false)
                            }
                          >
                            <Icon name={item.icon} />
                            <span className="bo-nav-label">{item.label}</span>
                            {item.count && (
                              <span className="bo-nav-count">{item.count}</span>
                            )}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
        <div className="bo-sidebar-bottom">
          <div className="bo-usage-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "var(--bo-green)",
                }}
              />{" "}
              Workspace status
            </div>
            <p className="bo-muted" style={{ fontSize: 11, margin: "8px 0 10px" }}>
              All core services operational
            </p>
            <Progress value={100} tone="green" />
          </div>
          <button
            className="bo-user"
            onClick={onUserClick}
            style={{
              width: "100%",
              border: "none",
              background: "transparent",
              cursor: onUserClick ? "pointer" : "default",
              textAlign: "left",
            }}
            type="button"
          >
            <Avatar initials={derivedInitials} />
            <div className="bo-user-copy">
              <strong>{user}</strong>
              <span>{role}</span>
            </div>
            <span style={{ marginLeft: "auto", color: "var(--bo-ink-tertiary)" }}>
              <Icon name="chevron-down" />
            </span>
          </button>
        </div>
      </aside>
      <main className="bo-main">
        <header className="bo-topbar">
          <div className="bo-breadcrumb">
            <Button
              aria-label="Open navigation"
              className="bo-mobile-menu-btn"
              iconOnly
              leadingIcon="menu"
              onClick={() => setMobileOpen(true)}
              size="sm"
              variant="ghost"
            />
            <span>{appName}</span>
            <Icon name="chevron-right" size={12} />
            <strong style={{ color: "var(--bo-ink)" }}>{breadcrumb}</strong>
          </div>
          <div className="bo-top-actions">
            <div className="bo-search" style={{ position: "relative" }}>
              <Input
                ref={searchInputRef}
                aria-label="Search"
                onChange={
                  onSearchChange
                    ? (event) => onSearchChange(event.target.value)
                    : undefined
                }
                {...(onSearchKeyDown ? { onKeyDown: onSearchKeyDown } : {})}
                placeholder={searchPlaceholder}
                {...(searchValue !== undefined ? { value: searchValue } : {})}
              />
              {searchPopover}
            </div>
            <Button
              aria-label="Calendar"
              iconOnly
              leadingIcon="calendar"
              onClick={onCalendarClick}
              title="Work calendar & forecast"
            />
            <span style={{ position: "relative", display: "inline-flex" }}>
              <Button
                aria-label="Notifications"
                iconOnly
                leadingIcon="bell"
                onClick={onNotificationsClick}
                title="Notifications & escalations"
              />
              {notificationsCount && notificationsCount > 0 ? (
                <span className="bo-notif-count" aria-hidden="true">
                  {notificationsCount > 9 ? "9+" : notificationsCount}
                </span>
              ) : null}
            </span>
          </div>
        </header>
        <div className="bo-content bo-content-enter" key={currentPath ?? breadcrumb}>
          {children}
        </div>
      </main>
    </div>
  );
}
