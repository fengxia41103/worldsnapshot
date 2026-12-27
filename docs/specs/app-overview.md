---
title: App overview
type: spec
status: living
owner: fengxia
last_verified: 2026-12-27
plans:
  - docs/plans/completed/redesign-2026-plan.md
code:
  - src/routes.jsx
  - src/App.jsx
  - src/models/worldbank/index.js
---

# App overview

What the live app (`src/`) does today. Written from `src/routes.jsx` and `src/App.jsx`; refine each
feature into its own spec as the redesign ships.

## Intent

As a researcher, I want to browse and compare World Bank indicators across countries, so that I can
see a country's economic and development status quickly.

## Acceptance criteria

- WHEN the app loads THE SYSTEM SHALL fetch the country list and every page of the indicator list
  from `api.worldbank.org` and store them in the `wb` Redux slice.
- The dashboard, themes, search ranking and navigation are specified in
  [`dashboard.md`](dashboard.md).
- THE SYSTEM SHALL serve these routes: `/` (home), `/dashboard`, `/search`, `/browse/indicators`,
  `/browse/countries`, `/browse/topics`, `/browse/sources`, `/indicator/:id`,
  `/country/:countryCode`, `/sources/:source`, `/topics/:topic`, `/about`.
- THE SYSTEM SHALL use the DATA USA palette: primary `#2E5266`, secondary `#6E8898`, gold accent
  `#D3A625` on `#F5F5F5`. Error, success and secondary-text colors are darker than the plan's
  values so text meets 4.5:1 contrast.
- WHEN a user visits `/indicators` or `/countries` THE SYSTEM SHALL redirect to the matching
  `/browse/...` route.
- WHEN a route is unknown THE SYSTEM SHALL redirect to `/404`.
- IF an indicator request fails, returns an error envelope or returns no data THEN THE SYSTEM
  SHALL show the error per country in place of that indicator's graph.
- IF the country or indicator list request fails THEN THE SYSTEM SHALL show an error banner.

## Open items

- None. Feature detail lives in [`dashboard.md`](dashboard.md).
