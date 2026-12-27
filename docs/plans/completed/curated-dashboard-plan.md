---
title: Curated dashboard, default countries and indicator search fix
type: plan
jira: none
status: implemented
owner: fengxia
branch: refactor-2026-redesign
spec: docs/specs/dashboard.md
decisions: []
---

# Curated dashboard, default countries and indicator search fix

## Intent

As a visitor who does not know World Bank indicator names, I want a dashboard that already shows
key indicators for a familiar set of countries, so that I can explore and compare without
searching for keywords first.

## Step 0: findings

- Searching "birth rate" returned nothing. The World Bank has 29,544 indicators. `App.jsx` asked
  for `per_page=20000` and read only page 1, so 9,544 indicators were never loaded, including all
  of `SP.DYN.*` (birth rate, fertility, life expectancy). One request with `per_page=30000` takes
  about 0.7 s and is about 800 KB gzipped.
- Of 29,544 indicators only 1,498 belong to World Development Indicators (WDI, source id `2`).
  Most of the rest are niche (8,308 Education Statistics, 3,561 Atlas of Social Protection).
  Search results should rank WDI first.
- `country/USA;CAN;.../indicator/X` returns every country in one response, so one request per
  indicator replaces one request per (country, indicator).
- `EN.ATM.CO2E.PC` (CO2 per capita) is archived. Its replacement is `EN.GHG.CO2.PC.CE.AR5`.
- Every curated indicator below was checked on 2026-12-27 for the eight default countries: all
  have values, latest year 2021 to 2025.

## Acceptance criteria

- THE SYSTEM SHALL load every indicator the World Bank lists, across all result pages.
- WHEN a user searches indicators THE SYSTEM SHALL match every word of the query in the name or
  description, and rank name matches and WDI indicators first.
- THE SYSTEM SHALL start with eight default countries: United States, Canada, Brazil, United
  Kingdom, Germany, China, Japan, India.
- WHEN a user opens `/dashboard` THE SYSTEM SHALL show charts for curated indicators without any
  setup.
- THE SYSTEM SHALL group curated indicators into a Snapshot tab and six themes: Economy, People,
  Health, Education, Environment, Technology. The selected tab SHALL be in the URL (`?theme=`).
- THE SYSTEM SHALL let the user add and remove countries on the dashboard, and reset to defaults.
- THE SYSTEM SHALL draw each country in the same color on every chart.
- THE SYSTEM SHALL offer each chart as a trend over time and as a ranking of latest values.
- THE SYSTEM SHALL show missing years as gaps, not zeros.
- WHERE a user pins an indicator from its page THE SYSTEM SHALL show it under "My indicators".
- IF an indicator request fails THEN THE SYSTEM SHALL show the error message in that chart's card.
- IF the country or indicator list fails to load THEN THE SYSTEM SHALL show an error banner.
- WHEN a user opens the home page THE SYSTEM SHALL offer theme cards and popular indicators as
  starting points.

## Design

- `src/models/worldbank/api.js`: fetch helpers with error-envelope checks, paging, and a pure
  `toSeries` / `latestValues` transform.
- `src/models/worldbank/search.js`: pure ranked indicator search, shared by the search page, the
  indicator list and the indicator picker.
- `src/models/catalog.js`: default countries, themes and curated indicators (plain data).
- `src/models/worldbank/useIndicatorSeries.js`: hook with a module-level promise cache keyed by
  indicator and countries. Chart data stays out of Redux (AGENTS.md rule).
- `src/components/wb/IndicatorChartCard`: one card per indicator with a Trend/Ranking toggle.
  It mounts lazily so off-screen charts do not fetch.
- `src/components/wb/CountryPicker`: country chips in chart colors, an autocomplete for adding
  countries, and a reset button.
- `src/views/Dashboard`: rewritten around the catalog. `src/views/Home`: theme cards, popular
  indicators, a real search box.
- `HighchartGraph` accepts point objects and null values, a compact number formatter, and
  `keepNegative` for bars.

## Tasks

- [x] Load all indicator pages; show a banner when reference data fails
- [x] Ranked search, used in search page, indicator list and indicator picker
- [x] Catalog, default countries, stable colors
- [x] `useIndicatorSeries`, `IndicatorChartCard`, `CountryPicker`
- [x] Dashboard rewrite; Home theme cards; pin from indicator page
- [x] Tests for api, search, catalog, chart card and dashboard
- [x] Spec `docs/specs/dashboard.md`

## Phase 2: the suggestions

Step 0 findings (2026-12-27):

- `country/all/indicator/X?mrnev=1&per_page=400` returns the most recent non-empty value for all
  265 countries and aggregates in one request. It feeds both the world map and the country ranks.
- `@highcharts/map-collection` unpacks to 132 MB. Only `custom/world.topo.json` (186 KB, 212
  shapes, keyed by `iso-a3`) is needed, so it is vendored in `public/maps/` and fetched from the
  app's own origin when a map first renders.
- `highcharts/modules/map` 13 is a plugin that attaches to the imported Highcharts instance.

Acceptance criteria:

- WHEN the dashboard URL has `countries=USA,CAN` THE SYSTEM SHALL select those countries, and
  WHILE the user changes the selection THE SYSTEM SHALL keep the URL in sync.
- THE SYSTEM SHALL remember the selected countries and pinned indicators in `localStorage` and
  restore them on the next visit. IF the stored value is malformed THEN THE SYSTEM SHALL use the
  defaults.
- THE SYSTEM SHALL show a world map colored by an indicator's latest value on the dashboard
  ("World map" tab) and on each indicator page. WHEN a user clicks a country THE SYSTEM SHALL open
  its profile.
- WHEN a user opens `/country/:code` THE SYSTEM SHALL show, per theme, each curated indicator's
  latest value, its year and the country's rank among countries (aggregates excluded).
- THE SYSTEM SHALL list up to 8 related indicators on an indicator page: shared topic first,
  then WDI, then the same id prefix.
- WHEN a user presses Ctrl+K or Cmd+K, or clicks Search in the top bar, THE SYSTEM SHALL open a
  search palette over the current page with keyboard navigation (arrows, Enter, Esc).
- THE SYSTEM SHALL load each page's code on first visit (route-level code splitting).
- The topic, source and country pages SHALL use `IndicatorChartCard`; the legacy per-country
  fetch path (`WorldBankIndicatorDetail`, `WorldBankGraph`, `wb.activeData`) is removed.

Tasks:

- [x] Countries in the URL; persist countries and pins
- [x] `fetchLatestAll`, shared request cache, world map card
- [x] Country profile with ranks; related indicators; command palette
- [x] Route-level `React.lazy`
- [x] Move topic, source and country pages to `IndicatorChartCard`; remove the legacy path
- [x] Tests, spec, docs

## Progress log

- 2026-12-27: Step 0 findings recorded; implementation done in one pass.
- 2026-12-27: Phase 2 started (the suggestions below).
- 2026-12-27: Phase 2 done. The profile page exposed a World Bank CDN fault (see Outcome).

## Suggestions (built in phase 2)

- Put the dashboard countries in the URL (`?countries=USA,CAN`) so a view can be shared.
- Keep the country selection and pinned indicators in `localStorage` across visits.
- World map (Highcharts Maps) colored by the selected indicator, with click-through to a country.
- Country profile page built from the same themes, with each value's rank among all countries.
- "Related indicators" on an indicator page (same topic, WDI first).
- Command palette search (Ctrl+K) available on every page.
- Split the bundle per route with `React.lazy` (about 1.1 MB today).

## Outcome

Shipped on `refactor-2026-redesign`, 2026-12-27. Behavior is specified in
[`docs/specs/dashboard.md`](../../specs/dashboard.md).

- Phase 1: all indicator pages load, ranked search, default countries, curated themes, chart cards
  with trend and ranking, home theme cards, pinning.
- Phase 2: countries in the URL, saved preferences, world map, country profile with ranks,
  related indicators, Ctrl+K palette, route-level code splitting. The entry chunk went from
  1,151 KB to 730 KB (238 KB gzip); Highcharts (332 KB) and the map module (86 KB) load only on
  pages that draw charts.
- The legacy per-country fetch path is gone: `WorldBankIndicatorDetail`, `WorldBankGraph`,
  `LazyGraph`, `LazyIndicatorDetail`, `FilterDrawer`, the keyword filter, `ChipListWithClickToggle`
  and `wb.activeData`. Topic and source pages use `IndicatorChartCard` via `IndicatorGroupPage`.

Deviations:

- Visiting `/country/:code` no longer adds the country to the selection. With saved preferences
  that would have made every visited country stick; the profile has an "Add to comparison" button.
- The topic page lost its A-Z navigator and column toggle; it has a filter box and pages of 12.
- Requests retry network errors, 429 and 5xx twice. Found while testing: the World Bank CDN
  served a cached `per_page=1000` response for `NE.TRD.GNFS.ZS` without CORS headers, so the
  browser blocked it. Latest-value requests use `per_page=500`, which is served correctly.

Follow-ups:

- The CDN fault can hit any URL. If it recurs, retry with a different `per_page` on a network
  error.
- "Highest" ranks are neutral; some indicators (infant mortality, PM2.5) are better when lower.
  A per-indicator `lowerIsBetter` flag in the catalog would let the profile say "best" and "worst".
