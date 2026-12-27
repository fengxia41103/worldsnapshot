---
title: Analysis views - relationships, peer averages, similar countries
type: plan
jira: none
status: implemented
owner: fengxia
branch: feat-analysis
specs:
  - docs/specs/dashboard.md
---

# Analysis views

## User story

As someone exploring World Bank data, I want to see how indicators relate to each other, how a
country compares with its region and income group, and which countries are most like it, so I
can understand a number in context instead of on its own.

## Scope

Three analyses that reuse the latest-values request (`country/all/indicator/X?mrnev=1`, cached in
`requestCache.js`). No new dependency, no new kind of request.

1. **Relationships**: a dashboard tab with a scatter of two curated indicators, every country a
   dot colored by region, a trend line, the correlation, and the countries furthest above and
   below the line.
2. **Peer averages**: on the country profile, each tile shows the region, income group and World
   values; pinned charts draw the country against its region, income group and World.
3. **Similar countries**: on the country profile, the 5 countries closest across the curated
   per-person and rate indicators, with a link that opens them on the dashboard.

Out of scope: animated scatter over years, biggest movers, population pyramid (need every year
for every country; see the ideas list in the PR #9 discussion).

## Step 0 findings

- Regions are aggregates with ISO3 ids that match `country.region.id` (`LCN`, `NAC`, `SAS`, ...).
- Income groups (`HIC`, `UMC`, `LMC`, `LIC`) come back from indicator requests with an empty
  `countryiso3code`; only `country.id` (the 2-letter code: `XD`, `XT`, `XN`, `XM`) identifies
  them. The path accepts the 2-letter code (`country/BRA;XT/indicator/...`).
  `fetchLatestAll` currently drops those rows. Use `country.id` as the fallback code, as
  `toSeries` already does, and refer to income groups by `incomeLevel.iso2code`.
- `incomeLevel.id = "INX"` means "Not classified"; it has no peer group.
- One latest-values request per indicator is about 265 rows (1 page of 500). The profile already
  loads 28 of them for the tiles, so similar countries costs no extra requests.

## Acceptance criteria (EARS)

Relationships

- WHEN a user opens `/dashboard?theme=scatter` THE SYSTEM SHALL plot every real country that
  has both values, X default GDP per person, Y default life expectancy, chosen from the curated
  indicators and kept in the URL as `x` and `y`.
- THE SYSTEM SHALL use a logarithmic axis for an indicator whose values are all positive and span
  more than 100x, and fit the trend line on the same scale.
- THE SYSTEM SHALL show the Pearson correlation `r` (on the plotted scale), the number of
  countries, and the 5 countries furthest above and 5 furthest below the line.
- THE SYSTEM SHALL draw the selected countries larger and labeled; clicking a dot opens that
  country's profile.
- IF fewer than 10 countries have both values THEN THE SYSTEM SHALL say so instead of a line.
- THE SYSTEM SHALL state that correlation does not show cause.

Peer averages

- WHEN a profile tile shows a value THE SYSTEM SHALL also show the latest value for the
  country's region, its income group (unless "Not classified") and the World, when available.
- Pinned charts on the profile SHALL draw the country, its region, its income group and World.

Similar countries

- THE SYSTEM SHALL compare countries on the curated indicators except totals (GDP, population),
  using z-scores across real countries, after a log transform for indicators that would get a
  log axis.
- THE SYSTEM SHALL only rank a candidate that shares at least 60% of the indicators the country
  has, and SHALL show the 5 closest with region and income group.
- "Compare on the dashboard" SHALL open `/dashboard?countries=<country>,<5 similar>`.

## Tasks

- [x] `fetchLatestAll`: fall back to `country.id` for the code; test.
- [x] `models/analysis/stats.js`: `pearson`, `linearFit`, `axisScale`; tests.
- [x] `models/analysis/scatter.js`: `scatterPoints`, `outliers`; tests.
- [x] `models/analysis/peers.js`: `peerGroups(country)`; tests.
- [x] `models/analysis/similar.js`: `similarCountries`; tests.
- [x] `components/wb/ScatterCard` with pure `scatterOptions.js`; Dashboard "Relationships" tab.
- [x] Profile: peer line on tiles, peers in pinned charts, "Most similar countries" section.
- [x] Spec, checks, screenshots; move plan to `completed/`.

## Progress log

- 2026-12-27: Plan written. Step 0 checked against the live API.
- 2026-12-27: Done. Checked in the browser: scatter of GDP per person vs life expectancy (214
  countries, r = 0.85 on log GDP) and the Brazil profile (similar: Colombia, Costa Rica,
  Ecuador, Chile, Peru; peer values on every tile).

## Outcome

Shipped on `feat-analysis`. Behavior is in [`docs/specs/dashboard.md`](../../specs/dashboard.md).

- Relationships tab with region-colored scatter, trend line, `r` in words, top 5 above and below.
- Profile tiles show region, income group and World values; pinned charts draw them.
- Most similar countries over 26 indicators, with a dashboard link.
- `fetchLatestAll` now keeps income-group rows (keyed by their 2-letter code). The map and ranks
  were unaffected: both filter to real countries.

Deviations:

- The log axis shows one tick per power of ten; the Highcharts default labels overlapped.
- `useLatestMany` returns partial data if some indicators fail, and errors only if all fail, so
  one bad request does not hide the similar-countries list.

Follow-ups: animated scatter over years, biggest movers, population pyramid (see Scope).
