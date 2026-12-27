---
title: Dashboard, curated themes and indicator search
type: spec
status: living
owner: fengxia
last_verified: 2026-12-27
plans:
  - docs/plans/completed/analysis-plan.md
  - docs/plans/completed/curated-dashboard-plan.md
code:
  - src/models/analysis/
  - src/components/wb/ScatterCard/
  - src/components/wb/SimilarCountries/index.jsx
  - src/models/persist.js
  - src/models/hooks/useCountriesInUrl.js
  - src/models/worldbank/requestCache.js
  - src/components/ui/WorldMap/
  - src/components/wb/WorldMapCard/index.jsx
  - src/components/wb/WorldBankCountryDetail/
  - src/components/wb/CommandPalette/
  - src/components/wb/IndicatorGroupPage/
  - src/views/Dashboard/index.jsx
  - src/models/catalog.js
  - src/models/worldbank/api.js
  - src/models/worldbank/search.js
  - src/models/worldbank/useIndicatorSeries.js
  - src/components/wb/IndicatorChartCard/
  - src/components/wb/CountryPicker/index.jsx
---

# Dashboard, curated themes and indicator search

## Intent

As a visitor who does not know World Bank indicator names, I want a dashboard that already shows
key indicators for a familiar set of countries, so that I can explore and compare without
searching for keywords first.

## Behavior

### Countries

- THE SYSTEM SHALL start with eight countries: USA, CAN, BRA, GBR, DEU, CHN, JPN, IND
  (`DEFAULT_COUNTRIES` in `src/models/catalog.js`).
- THE SYSTEM SHALL allow at most 12 selected countries and at least one.
- THE SYSTEM SHALL give each selected country a color by its position in the list and use it on
  every chart and on its chip.
- WHEN the selection differs from the defaults THE SYSTEM SHALL offer "Default countries" to
  restore them.
- The country picker lists real countries first, then "Regions and groups" (World Bank
  aggregates such as World, European Union).
- WHEN the dashboard URL has `countries=USA,CAN` THE SYSTEM SHALL select those countries
  (valid 2-3 character codes only, upper-cased, deduplicated), and WHILE the user changes the
  selection THE SYSTEM SHALL keep `countries` in the URL. Other query params are kept.
- THE SYSTEM SHALL save the selected countries and pinned indicators in `localStorage`
  (`worldsnapshot:v1`) and restore them on the next visit. IF the stored value is malformed or
  storage is unavailable THEN THE SYSTEM SHALL use the defaults.
- Visiting `/country/:code` does not change the selection; the profile's "Add to comparison"
  button does.

### Dashboard (`/dashboard`)

- THE SYSTEM SHALL show tabs: Snapshot, Economy, People, Health, Education, Environment,
  Technology, World map, Relationships, My indicators. The tab is in the URL as `?theme=<id>`; unknown or missing means
  Snapshot.
- Snapshot shows eight headline indicators as rankings. Theme tabs show 3 to 6 indicators as
  trends. Each card can switch between Trend (lines over time) and Ranking (latest value per
  country, highest first, labeled with its year).
- WHEN a user clicks a card's expand button THE SYSTEM SHALL widen that card to the full content
  width and raise the chart from 320 px to 520 px; clicking it again restores it. This applies
  to chart grids on the dashboard, topic and source pages and the country profile; it is not
  remembered.
- My indicators shows `wb.selectedIndicators`. Users add them with "Add Indicator" on the tab or
  "Pin to dashboard" on an indicator page, and remove them with the card's close button.
- World map colors every country by a curated indicator's latest value (`?indicator=<id>`,
  default the first curated indicator). The color scale is logarithmic when all values are
  positive and span more than 100x. WHEN a user clicks a country THE SYSTEM SHALL open its
  profile.
- Relationships (`?theme=scatter&x=<id>&y=<id>`, defaults GDP per person and life expectancy,
  both from the curated indicators) plots every real country with both latest values, colored
  by region, selected countries larger and labeled. An axis is logarithmic when its values are
  all positive and span more than 100x; the trend line, correlation `r` and residuals use the
  plotted scales. Below the chart: country count, `r` in words, and the 5 countries furthest
  above and below the line with the value the line predicts. Fewer than 10 countries: no line.
  Clicking a dot opens the profile. The caption says correlation does not show cause.
- WHEN a card scrolls within 300 px of the viewport THE SYSTEM SHALL fetch its data once, for all
  selected countries in one request (`country/A;B;C/indicator/X?date=1990:<this year>`).
- THE SYSTEM SHALL cache results per request for the session (`requestCache.js`, not Redux).
  IF a request fails with a network error, HTTP 429 or 5xx THEN THE SYSTEM SHALL retry it twice
  (600 ms, then 1,200 ms). World Bank error messages are not retried. A failed request is not
  cached, so a later mount tries again.
- THE SYSTEM SHALL draw missing years as gaps and trim leading and trailing years with no values.
- IF a request fails THEN THE SYSTEM SHALL show the World Bank's message in that card.
- IF no selected country has data THEN THE SYSTEM SHALL say so in the card.

### Search

- THE SYSTEM SHALL load every indicator page from `/indicator` (29,544 indicators in
  December 2026, two pages of 20,000).
- WHEN a user searches indicators THE SYSTEM SHALL require every word in the name or description,
  and rank: whole phrase in the name, then all words in the name, then World Development
  Indicators (source id 2), then shorter names.
- The same ranking serves `/search?q=`, `/browse/indicators` and the "Add Indicator" dialog.
- `/search` without a query, or with no results, shows popular indicators and theme shortcuts.
- Countries match on name, ISO3 id or ISO2 code.

### Indicator page (`/indicator/:id`)

- Header with topic, source and id; "Pin to dashboard"; the country picker; a trend/ranking
  chart for the selected countries; a world map; up to 8 related indicators (shared topic first,
  then World Development Indicators, then the same id prefix such as `SP.DYN`).

### Country profile (`/country/:code`)

- WHEN a user opens a profile THE SYSTEM SHALL show, per theme, each curated indicator's latest
  value, its year and "Nth highest of M", where M counts countries with a value (regions and
  income groups excluded), with a bar for the position.
- Each tile also shows the latest value for the country's region, its income group (unless "Not
  classified") and the World. Income groups are referenced by their 2-letter code (`XD`, `XT`,
  `XN`, `XM`) because the API returns them without an ISO3 code.
- Pinned indicators are charted for the country against its region, income group and World.
- "Most similar countries" lists the 5 closest real countries over the curated indicators except
  total GDP and population: values log-transformed where an axis would be logarithmic, z-scored
  across countries, distance = root mean square difference over shared indicators. A candidate
  must share at least 60% (and 3) of the country's indicators. "Compare these on the dashboard"
  opens `/dashboard?countries=<country and the 5>&theme=snapshot`.
- Values come from `country/all/indicator/X?mrnev=1&per_page=500`, the same request as the map.

### Topic and source pages

- `/topics/:topic` and `/sources/:source` chart their indicators for the selected countries,
  World Development Indicators first, 12 at a time with "Show more", with a filter box that uses
  the ranked search.

### Navigation

- The side navigation lists Home, Dashboard with each theme, World map, Relationships and My indicators (badge
  with the pinned count), Search, All indicators, Countries, About.
- The top bar has "Browse" (a menu with Countries, Indicators, Topics, Sources) and "About".
  `/browse/topics` lists topics A-Z and `/browse/sources` lists sources largest first, each with
  its indicator count and a filter box.
- WHEN a user opens a country or indicator page that exists THE SYSTEM SHALL record it as
  recently viewed (most recent first, at most 8 of each, saved with the other preferences). Home
  shows "Recently viewed" with a Clear button, then popular countries and indicators.
- The country list shows 48 cards and the indicator list 50, each with "Show more". Their search
  boxes apply 250 ms after typing stops.
- On wide screens (`lg` and up) WHEN a user clicks the menu button in the top bar THE SYSTEM SHALL
  collapse the navigation to a 72 px icon rail (labels as tooltips, the pinned count on the
  icon) or expand it back to 240 px, and remember the choice in `localStorage`
  (`worldsnapshot:nav`). On narrow screens the navigation is a drawer with labels.
- WHEN a user presses Ctrl+K or Cmd+K, or clicks Search in the top bar, THE SYSTEM SHALL open a
  search palette: themes and popular indicators when empty; otherwise matching themes, up to 5
  countries, up to 8 indicators and "See all results". Arrow keys move, Enter opens, Esc closes.
- Pages load as separate chunks on first visit, with a progress bar meanwhile.
  IF a chunk fails to load (dev server restarted, or a new deploy replaced the files) THEN THE
  SYSTEM SHALL reload the page once; a second failure in the same tab shows the error page.
- The home page has a search box (submits to `/search?q=`), a dashboard button, one card per
  theme, and popular indicator chips.
- IF the country or indicator list fails to load THEN THE SYSTEM SHALL show an error banner above
  every page.

## Curated content

Indicator ids, labels and themes live in `src/models/catalog.js`. Before adding one, check that
the World Bank returns recent values for the default countries; `EN.ATM.CO2E.PC` for example is
archived and returns an error.
