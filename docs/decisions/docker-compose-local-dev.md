# Local development uses Docker Compose

Status: accepted, 2026-12-27

## Context

The app needs a specific Node version (22). Setting it up by hand differs per machine. The app is
a static SPA with no other services.

## Decision

`docker compose up --build` runs the Vite dev server in a `node:22-slim` container on port 3000,
as the non-root `node` user. `src/`, `public/` and the config files are bind-mounted for hot
reload, with polling (`VITE_USE_POLLING=1`). `node_modules` lives in the image (`npm ci`), not on
the host. `.dockerignore` keeps `.env*` and `.npmrc` out of the build context.

## Consequences

- No local Node is needed. `npm run dev` still works for people who prefer it.
- `package.json` or `package-lock.json` changes need `docker compose build`.
- This setup is for development only. Production is a static `npm run build` synced to S3.
