# AGENTS.md

Map for AI agents working on `worldsnapshot`. This file is an index, not a manual. The detail lives
in the linked documents. CI keeps the links valid and this file under 150 lines
(`scripts/check_docs.py`).

## What this is

World Snapshot: a client-side React SPA that visualizes World Bank indicators per country and lets
users compare countries on a dashboard. There is no backend. All data comes from
`api.worldbank.org` in the browser. The branch `refactor-2026-redesign` is rebuilding the UI
after DATA USA (see the active plan).

## Read first

| Need | Read |
|------|------|
| Working rules (tests, commits, style, docs) | [`CODE_CONDUCT.md`](CODE_CONDUCT.md) **mandatory** |
| Repo layout, runtime, data flow, local dev, deployment | [`ARCHITECTURE.md`](ARCHITECTURE.md) |
| How `docs/` is organized, spec and plan standard | [`docs/STANDARD.md`](docs/STANDARD.md) |
| Index of every spec, plan and decision (generated) | [`docs/README.md`](docs/README.md) |

## Where knowledge lives

| Kind | Location | Rule |
|------|----------|------|
| **Spec**: what the system does now | `docs/specs/<feature>.md` | One per feature. Update it in the same PR as the behavior change. |
| **Plan**: how we get there | `docs/plans/active/`, `docs/plans/backlog/` | `docs/plans/completed/` is excluded from your context (`.aiexclude`). |
| **Decision**: why we chose it | `docs/decisions/` | Durable choices only. Cite them, do not re-litigate. |
| Diagrams, legacy notes | `docs/design/` | `legacy-components.md` describes the old `src2/` app. |
| Old retrospectives | `docs/archive/` | Excluded from context. |

Current specs: [App overview](docs/specs/app-overview.md) ·
[Dashboard, themes and search](docs/specs/dashboard.md).
Active plan: [Redesign 2026](docs/plans/active/redesign-2026-plan.md).

## Commands

```bash
docker compose up --build              # dev server on http://localhost:3000 (hot reload)
docker compose run --rm web npm test   # tests in the container
npm ci && npm run dev                  # dev server without Docker (Node 22, Vite, :3000)
npm test                               # Vitest + Testing Library, run once
npm run lint                           # ESLint (flat config, eslint.config.js)
npm run build                          # production build into build/
npm run format                         # Prettier write, sorts imports
python3 scripts/check_docs.py          # docs structure, links, front matter, index
```

## Rules that bite

- **`src/` is the live app. `src2/` is the legacy React 16 app** kept for reference. Do not edit
  it, import from it, or copy its patterns (class components, 8 chart engines).
- **Use path aliases** from `vite.config.js` (mirrored in `jsconfig.json`): `@/`, `@Components`,
  `@Views`, `@Layouts`, `@Models`. Prettier sorts imports.
- **UI is Material UI 9 plus Highcharts, nothing else.** Shared building blocks live in
  `src/components/ui/` (`HighchartGraph`, `WorldMap`, `LazyMount`, `Glossary`, ...). Reuse them;
  `@fengxia41103/storybook` is deprecated and removed. See
  [`docs/decisions/mui-highcharts-ui.md`](docs/decisions/mui-highcharts-ui.md).
- **MUI 9 APIs only:** `Grid size={{ xs: 12, md: 6 }}` (no `item`/`xs` props), `slotProps`
  instead of `InputProps`/`PaperProps`, layout props in `sx` (not `mt={2}`).
- **Redux holds reference data and user selections only** (`wb` slice: countries, indicators,
  selected countries, pinned indicators). Chart data goes through the request cache
  (`models/worldbank/requestCache.js`), never Redux. Selections persist via `models/persist.js`;
  validate anything read from `localStorage` or the URL.
- **Fetch World Bank data through `src/models/worldbank/api.js`** (`fetchWorldBank`,
  `fetchAllPages`, `fetchIndicatorSeries`): one request per indicator for all countries, error
  envelope handled, temporary failures retried. Charts use `useIndicatorSeries`, maps and ranks
  `useLatestAll`; curated ids live in `src/models/catalog.js`. Check a new curated id against the
  API for the default countries first.
- **Never swallow API errors silently.** Check `response.ok` and the World Bank error envelope
  (`data[0].message`), then show the user a state. Existing `console.error`-only paths are debt.
- **Do not commit** `.env*`, tokens or `build/`. Commit `package-lock.json` with dependency changes.
- **npm 10 crashes on `npm install` here** (arborist `edgesOut` bug). Use `npx npm@11 install <pkg>`
  to change dependencies; `npm ci` works with any npm.

## Conventions

- Commits: conventional (`feat(scope): subject`, 50 chars max); template is `commit.template`.
  Husky runs `lint-staged` (Prettier) on commit.
- Function components and hooks in `src/`. Default parameters, not `defaultProps` (React 19).
- Tests: `*.test.js(x)` next to the code, Vitest + Testing Library, jsdom. Keep chart option
  builders pure (see `components/ui/HighchartGraph/options.js`) so they can be unit tested.
- Prettier: 80 columns, double quotes, trailing commas. ESLint: airbnb + prettier.

## Docs definition of done

1. Behavior changed: update the matching `docs/specs/` file in the same PR.
2. Plan shipped: move it to `docs/plans/completed/`, set `status: implemented`, fill in `## Outcome`.
3. New plan: `docs/plans/active/<slug>-plan.md` with front matter, user story, EARS criteria.
4. Run `python3 scripts/check_docs.py --fix-index` and commit the regenerated `docs/README.md`.
