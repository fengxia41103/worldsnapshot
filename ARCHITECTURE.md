# Architecture

System map for `worldsnapshot`. Behavior of each feature lives in [`docs/specs/`](docs/specs/).
Rules for working here are in [`CODE_CONDUCT.md`](CODE_CONDUCT.md).

## Runtime

A static single-page app. No server code. The browser fetches from `https://api.worldbank.org/v2`
and renders with React.

```
Browser
  index.html -> src/main.jsx -> Redux Provider -> MUI ThemeProvider -> App.jsx
    App.jsx    fetches countries + indicators once -> dispatch(setCountries / setIndicators)
    routes.jsx (createBrowserRouter) -> MainLayout (TopBar, NavBar) -> views/components
    views and components read the `wb` slice, fetch indicator data per country, draw charts
```

## Stack

React 19, Material UI 9, Highcharts 13 (`highcharts-react-official`), Redux Toolkit 2,
react-router 7, Vite 7, Vitest 4, ESLint 9, Prettier 3. Node 22, npm. Same stack as
`cwis-sfdc-management`; see [`docs/decisions/mui-highcharts-ui.md`](docs/decisions/mui-highcharts-ui.md).

## Repo layout

| Path | Purpose |
|------|---------|
| `index.html` | Vite entry. Loads `src/main.jsx`. |
| `src/main.jsx`, `src/App.jsx` | Providers, theme, reference-data fetch, router. |
| `src/routes.jsx` | Route table and side-nav items. |
| `src/models/` | Redux store (`store.js`, saves selections through `persist.js`), the `worldbank` slice, World Bank API helpers (`worldbank/api.js`), the request cache with retry (`worldbank/requestCache.js`), data hooks (`useIndicatorSeries`, `useLatestAll`), ranked and related search (`worldbank/search.js`), URL sync (`hooks/useCountriesInUrl.js`) and the curated catalog (`catalog.js`). |
| `src/utils/format.js` | Compact number formatting for charts (29.2T, 1.4B). |
| `src/views/` | Route-level pages: Home, Dashboard, SearchResults, IndicatorDetailPage. |
| `src/components/ui/` | Shared UI on MUI: HighchartGraph, WorldMap (Highcharts Maps, lazy chunk), LazyMount, Glossary, GlossaryDT, NotFoundView, SimpleSnackbar. |
| `public/maps/world.topo.json` | Vendored world shapes for the map (see `public/maps/README.md`). |
| `src/components/wb/` | World Bank components: `IndicatorChartCard`, `WorldMapCard`, `CountryPicker`, `CommandPalette`, `IndicatorGroupPage`, `ThemeIcon`, country profile, lists and cards. |
| `src/components/common/` | FilterDrawer. |
| `src/layouts/` | MainLayout, TopBar, NavBar, NavBarItem. |
| `src/theme/` | MUI theme with the DATA USA palette; `brand.js` holds the raw colors for charts and gradients. |
| `src2/` | Legacy React 16 app. Reference only. Described in `docs/design/legacy-components.md`. |
| `vite.config.js` | Aliases, dev server (:3000), build output `build/`, Vitest config. |
| `jsconfig.json` | Alias mirror for editors. |
| `docs/` | Knowledge base. Index: `docs/README.md`. Rules: `docs/STANDARD.md`. |
| `scripts/check_docs.py` | Docs check, run in CI and pre-commit. |

## Data flow

1. `App.jsx` loads `/country` and every page of `/indicator` (`fetchAllPages`) into the `wb`
   slice. A failure sets `wb.referenceError`, which `MainLayout` shows as a banner.
2. Selected countries are `wb.activeCountries` (defaults in `catalog.js`); pinned indicators are
   `wb.selectedIndicators`. Both are restored from and saved to `localStorage`; the dashboard
   also mirrors the countries in `?countries=`.
3. `IndicatorChartCard` calls `useIndicatorSeries`: one request `country/A;B/indicator/X` for all
   selected countries, transformed by the pure `toSeries` / `latestValues`.
4. `WorldMapCard` and the country profile call `useLatestAll`: one request
   `country/all/indicator/X?mrnev=1` per indicator, shared by map and ranks.
5. Every request goes through `requestCache.js`: one promise per key for the session, two
   retries on network/429/5xx errors, failures evicted.

## Local development

Docker (preferred, no local Node needed):

```bash
docker compose up --build              # http://localhost:3000
docker compose run --rm web npm test
docker compose run --rm web npm run lint
docker compose down
```

`src/`, `public/`, `index.html` and the config files are bind-mounted, so edits hot reload.
Polling is on (`VITE_USE_POLLING=1`) because inotify does not cross Linux bind mounts. Changes to
`package.json` or `package-lock.json` need `docker compose build`.

Without Docker: `npm ci && npm run dev` (Node 22, see `.nvmrc`).

To change dependencies use `npx npm@11 install <pkg>`. npm 10 (bundled with Node 22) crashes in
this tree with `Cannot read properties of null (reading 'edgesOut')`.

The World Bank API needs outbound internet. The app reads no environment variables.

## Testing

Vitest with jsdom and Testing Library. Config is the `test` block in `vite.config.js`; setup is
`src/setupTests.js`, which adds jest-dom matchers and stubs `CSS.supports` and
`IntersectionObserver` (missing in jsdom, needed by Highcharts and the lazy loaders).

| Test | Covers |
|------|--------|
| `src/App.test.jsx` | App loads reference data into the store and renders the home page (fetch stubbed). |
| `src/models/worldbank/api.test.js` | Error envelope, paging, `toSeries`, `latestValues`. |
| `src/models/worldbank/search.test.js` | Ranked indicator search ("birth rate") and country match. |
| `src/models/catalog.test.js` | Catalog integrity: defaults, unique ids, colors. |
| `src/views/Dashboard/Dashboard.test.jsx` | Default countries, theme tabs in the URL, add/reset countries. |
| `src/components/wb/IndicatorChartCard/IndicatorChartCard.test.jsx` | One request for all countries, error and empty states, chart data. |
| `src/layouts/NavBarItem/isActiveHref.test.js`, `src/utils/format.test.js` | Nav highlighting, number format. |
| `src/models/persist.test.js` | Saved preferences (including malformed storage), store restore, `?countries=` parsing. |
| `src/models/worldbank/requestCache.test.js` | Retry rules and shared cache. |
| `src/components/wb/CommandPalette/CommandPalette.test.jsx` | Palette entries and keyboard navigation. |
| `src/components/ui/ui.test.jsx` | Shared UI, chart and map options. |
| `src/models/worldbank/worldbank.test.js` | Reducers and selectors of the `wb` slice. |

## Tooling

| Tool | Config |
|------|--------|
| Prettier (80 cols, import sort) | `.prettierrc.json`, `.prettierignore` |
| ESLint 9 flat config | `eslint.config.js` |
| Husky 9 + lint-staged | `.husky/pre-commit`: Prettier on staged files, docs check when docs change |
| Commit template | `commit.template` (`git config commit.template commit.template`) |
| Docs check | `python3 scripts/check_docs.py`; CI `.github/workflows/docs-hygiene.yml` |

## Deployment

`npm run build` writes `build/`. Sync it to the S3 static website bucket
(`aws s3 sync build/ s3://<bucket>/ --delete`). Set the bucket's error document to `index.html`
so deep links work. Bucket name and access are not recorded in this repo.

## Known debt

- The entry chunk is 730 KB (238 KB gzip), mostly MUI. Highcharts (332 KB) and the map module
  (86 KB) are separate chunks.
- The World Bank CDN can cache a response without CORS headers (seen 2026-12-27 for one URL;
  see the completed curated-dashboard plan). The app then shows "Could not load" for that tile.
