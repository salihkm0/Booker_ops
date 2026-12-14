# Contributing

## Development

```bash
pnpm install --frozen-lockfile
cp .env.example .env
docker compose up -d postgres redis
pnpm db:generate
pnpm db:validate
pnpm db:migrate
pnpm dev
```

## Pull Request Checklist

- Keep tenant-owned data scoped by tenant id and enforced server-side.
- Keep server credentials and `@booker-ops/db` out of web and Expo bundles.
- Keep app-to-app source imports out of the workspace graph.
- Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.

## Commit Style

Use small, descriptive commits. Prefer one concern per commit.
