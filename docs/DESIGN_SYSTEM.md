# Booker Ops UI foundation

The Fiscent references supplied for this milestone define the visual direction: a pale neutral application canvas, compact persistent sidebar, white inset surfaces, fine neutral borders, soft elevation, Figtree-like typography, blue primary actions, semantic status accents, dense data tables, compact KPI cards, charts, drawers and confirmation dialogs.

Booker Ops adopts those visual patterns, not Fiscent's finance-agent concepts or labels. Product information architecture remains based on Booker Ops: CRM, client lifecycle, onboarding, documents, assignment, work, requests, collaboration and administration.

## Package

`packages/design-tokens` is the platform-neutral source of semantic values, while `packages/ui` is the shared web component system. All three Next.js apps depend on it and import `@booker-ops/ui/styles.css`. The mobile app consumes the TypeScript values from `@booker-ops/design-tokens` and must not import browser CSS into React Native.

## Current foundation scope

The shared package provides the workspace shell, navigation patterns, buttons, badges, cards, stat cards, progress, avatars, form controls, page headers, empty states, generic data tables, tabs, dialogs and icons. `apps/staff-web/app/design-system` is the live component gallery.

## Implementation notes

- The web apps currently use a single shared light theme. Dark mode is not introduced because the provided reference set is a light interface.
- Typography uses a Figtree-first font stack with system fallbacks. A locally hosted licensed font can be added later; no remote font fetch is required at build time.
- Charts are not yet wrapped as a component. Add a shared chart API when the first Booker Ops reporting screen is implemented, based on the actual data and interactions required there.
- Use an established accessible primitive library behind `packages/ui` if complex comboboxes, menus, focus-managed dialogs or date pickers are required. Avoid exposing vendor components directly to app code.
- The current components are a foundation, not the complete production application. Data fetching, authorization, persistence and business actions remain in the feature/application layers.

## Install and verification

The workspace lockfile has been updated for the new local workspace packages. Install with the pinned package manager using `corepack pnpm install --frozen-lockfile`, then run `pnpm typecheck`, `pnpm lint`, and the relevant app build commands. This archive was prepared in an environment where the npm registry was unreachable and pnpm could not be bootstrapped, so dependency installation and full application builds could not be executed here. TS/TSX syntax transpilation and workspace manifest/lockfile importer consistency were checked locally.
