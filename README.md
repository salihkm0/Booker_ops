# Booker Ops

Booker Ops operations control platform monorepo built with TypeScript, pnpm workspaces, Turborepo, Next.js, React Native + Expo, NestJS, Prisma, PostgreSQL, Redis, and BullMQ.

This repository currently provides the runnable monorepo foundation. Business modules, authentication flows, CRM, workflows, job schedules, dashboards, Meta integration, Socket.IO, and private S3 storage are deferred to subsequent milestones.

## Workspaces

### Applications (`apps/`)

| Path                 | Package                     | Runtime                    | Local Port / Endpoint                            |
| -------------------- | --------------------------- | -------------------------- | ------------------------------------------------ |
| `apps/staff-web`     | `@booker-ops/staff-web`     | Next.js 16                 | `http://localhost:3000`                          |
| `apps/client-web`    | `@booker-ops/client-web`    | Next.js 16                 | `http://localhost:3001`                          |
| `apps/admin-web`     | `@booker-ops/admin-web`     | Next.js 16                 | `http://localhost:3002`                          |
| `apps/client-mobile` | `@booker-ops/client-mobile` | React Native + Expo        | Metro `:8081`                                    |
| `apps/api`           | `@booker-ops/api`           | NestJS 11 modular monolith | `http://localhost:4000` (`GET /health`, `/docs`) |
| `apps/worker`        | `@booker-ops/worker`        | Node.js + BullMQ           | Connects to Redis (`redis://127.0.0.1:6379`)     |

### Shared Packages (`packages/`)

| Path                         | Package                         | Purpose                                                                               |
| ---------------------------- | ------------------------------- | ------------------------------------------------------------------------------------- |
| `packages/db`                | `@booker-ops/db`                | Server-only Prisma client, schema, and migrations (`apps/api`, `apps/worker` only)    |
| `packages/contracts`         | `@booker-ops/contracts`         | Platform-neutral API types and Zod schemas shared across API, web, worker, and mobile |
| `packages/config`            | `@booker-ops/config`            | Server-side environment validation and Redis/CORS helpers                             |
| `packages/eslint-config`     | `@booker-ops/eslint-config`     | Shared ESLint flat configuration                                                      |
| `packages/typescript-config` | `@booker-ops/typescript-config` | Shared TypeScript compiler presets (`base`, `next`, `nestjs`, `node`, `expo`)         |

## Prerequisites

- **Node.js**: `>= 22.13.0` (CI uses `22.17.0`; `pnpm@11.7.0` rejects Node `< 22.13.0`)
- **pnpm**: `11.7.0` (pinned via `packageManager` in root `package.json`)
- **PostgreSQL 16** and **Redis 7**: via Docker Compose or local installations

## Local Environment Setup

1. Install dependencies from the workspace root:

   ```bash
   pnpm install --frozen-lockfile
   ```

2. Copy environment templates (keep `DATABASE_URL`, `REDIS_URL`, and `SESSION_SECRET` server-side only; never place them in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*`):

   ```bash
   cp .env.example .env
   ```

   App-level `.env.example` templates are also provided in `apps/api/.env.example`, `apps/worker/.env.example`, `apps/staff-web/.env.example`, `apps/client-web/.env.example`, `apps/admin-web/.env.example`, `apps/client-mobile/.env.example`, and `packages/db/.env.example`.

3. Start local PostgreSQL (`15432`) and Redis (`6379`):

   ```bash
   docker compose up -d postgres redis
   ```

4. Generate the Prisma client, validate the schema, and apply migrations:

   ```bash
   pnpm db:generate
   pnpm db:validate
   pnpm db:migrate
   ```

### Expo Device-Reachable API URL

Set `EXPO_PUBLIC_API_URL` in `apps/client-mobile/.env` (or root `.env`) depending on your target runtime:

- **iOS Simulator**: `http://localhost:4000`
- **Android Emulator**: `http://10.0.2.2:4000`
- **Physical Device on LAN**: `http://<YOUR_MACHINE_LAN_IP>:4000`

## Running Everything or a Single App

### Run all workspaces

```bash
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
```

### Run a single app

```bash
# Staff Web (http://localhost:3000)
pnpm dev:staff-web

# Client Web (http://localhost:3001)
pnpm dev:client-web

# Admin Web (http://localhost:3002)
pnpm dev:admin-web

# Client Mobile (Expo Metro on :8081)
pnpm dev:client-mobile

# NestJS API (http://localhost:4000)
pnpm dev:api

# BullMQ Worker (connects to local Redis)
pnpm dev:worker
```

Equivalent workspace filter commands:

```bash
pnpm --filter @booker-ops/staff-web dev
pnpm --filter @booker-ops/client-web dev
pnpm --filter @booker-ops/admin-web dev
pnpm --filter @booker-ops/client-mobile dev
pnpm --filter @booker-ops/api dev
pnpm --filter @booker-ops/worker dev
```

### Build a single app (with upstream package dependencies)

```bash
pnpm build:staff-web
pnpm build:client-web
pnpm build:admin-web
pnpm build:client-mobile
pnpm build:api
pnpm build:worker
```

### Database commands

```bash
pnpm db:generate
pnpm db:validate
pnpm db:migrate
pnpm db:reset
```

### Expo local bundle export

```bash
pnpm --filter @booker-ops/client-mobile build
```

This runs `expo export --platform android --platform ios --output-dir dist` and outputs Hermes `.hbc` bundles and `metadata.json` under `apps/client-mobile/dist`.

## License

MIT — see [LICENSE](LICENSE).

## Shared UI foundation

The web applications share `@booker-ops/ui` and `@booker-ops/design-tokens`. The UI package contains the Booker Ops component primitives and responsive workspace shell; design tokens are platform-neutral and can also be consumed by the Expo client app. See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) and [`packages/ui/README.md`](packages/ui/README.md). A live component gallery is available at `/design-system` in the staff web app.
