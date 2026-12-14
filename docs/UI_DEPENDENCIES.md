# UI dependency policy

The initial shared component kit is implemented with React, semantic HTML and CSS, and therefore introduces no third-party runtime dependency. This is intentional: the Fiscent reference is a bespoke design system, and importing a prebuilt theme would create visual overrides and duplicated primitives.

When the relevant feature is implemented, prefer wrapping these focused libraries inside `packages/ui` rather than importing them directly into application screens:

| Need                                          | Recommended library                       | Usage guidance                                                                                             |
| --------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Icons                                         | `lucide-react`                            | Consider replacing the small in-house icon set once the product's final icon inventory is stable.          |
| Accessible popovers, menus, dialogs, tooltips | Radix UI primitives                       | Use for complex focus management and keyboard interactions; keep Booker Ops styling in the shared package. |
| Data-heavy tables                             | `@tanstack/react-table`                   | Add when sorting, pinning, column visibility, server pagination and bulk selection are required.           |
| Charts                                        | `recharts`                                | Add with the first reporting feature; keep chart colors and tooltips token-driven.                         |
| Forms                                         | `react-hook-form` + `@hookform/resolvers` | Use with the existing Zod validation contracts for multi-step and complex forms.                           |
| Toasts                                        | `sonner`                                  | Add if the application needs a shared asynchronous feedback queue.                                         |
| Command palette                               | `cmdk`                                    | Add when global search becomes an interactive command/search surface.                                      |

Do not install all of these pre-emptively. Add them when a real screen needs the capability, then regenerate `pnpm-lock.yaml` using the repository's pinned pnpm version. This avoids increasing the dependency and security surface before the product requirements call for it.
