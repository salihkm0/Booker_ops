# @booker-ops/ui

Shared UI foundation for the Booker Ops monorepo. The package depends on the platform-neutral `@booker-ops/design-tokens` package and React peer dependencies. Components use semantic HTML and CSS tokens so the first UI milestone does not acquire a large third-party component framework or duplicate styling across apps.

## Import

```tsx
import {
  Button,
  Badge,
  Card,
  PageHeader,
  StatCard,
  WorkspaceShell,
} from "@booker-ops/ui";
import "@booker-ops/ui/styles.css";
```

## Included

- Semantic design tokens: color, typography, spacing, radius, elevation, focus, layout.
- Layout shell: grouped navigation, organization switcher, search, notifications, user context, responsive navigation.
- Components: Button, Badge, Card, CardHeader, CardBody, StatCard, Progress, Avatar, Input, Select, Textarea, Field, Divider, PageHeader, EmptyState, DataTable, Tabs, Dialog, Icon.
- Inline icon set to avoid coupling application UI to an icon runtime before the component system is stable.
- Staff design-system preview at `/design-system`.

## Design rules

- 4px base spacing scale; use the `--bo-space-*` tokens for layout rhythm.
- Page canvas `--bo-canvas`; content panels `--bo-card`; inset content `--bo-inner`.
- Default panel radius 16px; controls 8–10px; pills fully rounded.
- Primary action blue; status colors are semantic and should not be used decoratively.
- Use 12px metadata, 14px default body, 18–24px section headings, and 28–40px page headings.
- Use borders and subtle shadows for hierarchy; avoid heavy shadows and excessive gradients.
- Keep tables information-dense with clear row hover, compact labels, and status badges.

## Extending

Add primitives here only when they are used in at least two product surfaces or are foundational. Product-specific workflows belong in the relevant app or feature package. When adding third-party primitives, wrap them here so app screens consume Booker Ops APIs rather than vendor APIs directly.

## Next.js Server/Client Component boundary

`DataTable` is intentionally exported from `src/data-table.tsx` without a `"use client"` directive. Its `columns[].render` and `rowKey` callbacks are executed by the Server Component and must not be passed into a Client Component. It is safe for a cell renderer to return shared Client Components such as `Badge`; the rendered elements are produced on the server. Keep interactive table state (sorting, selection, pagination, filters) in a dedicated Client Component wrapper and pass serializable row data/configuration into that wrapper.

## Next.js Server/Client Component boundary

`DataTable` is intentionally exported from `src/data-table.tsx` without a `"use client"` directive. Its `columns[].render` and `rowKey` callbacks are executed by the Server Component and must not be passed into a Client Component. It is safe for a cell renderer to return shared Client Components such as `Badge`; the rendered elements are produced on the server. Keep interactive table state (sorting, selection, pagination, filters) in a dedicated Client Component wrapper and pass serializable row data/configuration into that wrapper.
