# Product

## What this is

**World Snapshot**: a web app that gives visual snapshots of countries' economic and development
status from World Bank Open Data (300+ countries, 17,000+ indicators). Inspired by
[DATA USA](https://datausa.io/). Demo: http://worldsnapshot.s3-website-us-east-1.amazonaws.com/

## Who uses it

- Researchers, students and analysts comparing countries on economic indicators.
- Anyone browsing World Bank indicators by source or topic.

## Core capabilities

- Home with search and category cards.
- Browse indicators (all, by source, by topic) and countries.
- Country detail page and indicator detail page with charts.
- Dashboard: pick countries and indicators, compare them side by side.

## Product principles

1. **Search first.** The home page leads with search, as DATA USA does.
2. **No backend.** The browser calls the World Bank API directly.
3. **Honest data.** Missing values show as gaps, never as zero. Show an error state when the API fails.
4. **Small surface.** Compose pages from existing components before adding new ones.

## Current work

No active plan. Shipped plans are in `docs/plans/completed/`; behavior is in `docs/specs/`.
