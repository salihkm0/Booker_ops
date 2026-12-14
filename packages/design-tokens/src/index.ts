/** Platform-neutral design tokens. Safe to consume from React Native and web apps. */
export const colors = {
  canvas: "#f0f1f5",
  panel: "#fafafa",
  card: "#f3f4f7",
  inner: "#ffffff",
  active: "#e7e9ef",
  mutedSurface: "#eef0f4",
  border: "#e3e5ea",
  borderStrong: "#d3d6de",
  ink: "#141518",
  inkSecondary: "#4b4f5a",
  inkTertiary: "#6a6f7b",
  blue: "#2f6bf0",
  blueHover: "#245bd8",
  blueSoft: "#eaf0ff",
  violet: "#0284c7",
  violetSoft: "#eef7fd",
  amber: "#d97706",
  amberSoft: "#fffbeb",
  green: "#16a34a",
  greenSoft: "#effcf3",
  rose: "#dc2626",
  roseSoft: "#fef2f2",
  danger: "#c32406",
  dangerSoft: "#fee2e2",
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;
export const radii = {
  xs: 6,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  xxl: 24,
  pill: 999,
} as const;
export const typography = {
  fontFamily:
    'Figtree, Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  size: {
    xs: 11,
    sm: 12,
    md: 14,
    lg: 16,
    headingSm: 18,
    headingMd: 20,
    headingLg: 24,
    displaySm: 28,
    displayMd: 32,
    displayLg: 40,
  },
  weight: { regular: "400", medium: "500", semibold: "600", bold: "700" },
  lineHeight: { tight: 1.2, normal: 1.45, relaxed: 1.6 },
} as const;
export const shadows = {
  xs: "0 1px 2px rgba(20,21,24,.04)",
  sm: "0 2px 6px rgba(20,21,24,.05)",
  md: "0 8px 24px rgba(20,21,24,.09)",
  lg: "0 20px 50px rgba(20,21,24,.16)",
} as const;
export const layout = {
  sidebarWidth: 244,
  sidebarCollapsedWidth: 72,
  topbarHeight: 64,
  contentMaxWidth: 1680,
} as const;
export type DesignColor = keyof typeof colors;
