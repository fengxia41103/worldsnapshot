# World Snapshot

Visual snapshots of countries' economic and development status, built on
[World Bank Open Data](https://data.worldbank.org/). Browse 17,000+ indicators and 300+ countries,
then compare countries side by side on a dashboard. Inspired by [DATA USA](https://datausa.io/).

Demo: http://worldsnapshot.s3-website-us-east-1.amazonaws.com/

## Stack

React 19, Material UI 9, Highcharts 13, Redux Toolkit, react-router 7, Vite 7, Vitest. Node 22.
There is no backend: the browser calls `https://api.worldbank.org/v2` directly.

## Quick start

With Docker (no local Node needed):

```bash
docker compose up --build        # http://localhost:3000, hot reload
docker compose down
```

Without Docker (Node 22, see `.nvmrc`):

```bash
npm ci
npm run dev                      # http://localhost:3000
```

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Vite dev server on port 3000 |
| `npm test` | Vitest, once (`npm run test:watch` to watch) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier on `src/` |
| `npm run build` | Production build into `build/` |
| `npm run preview` | Serve `build/` locally |
| `npm run docs:check` | Docs structure, links, front matter, index |

In Docker, prefix with `docker compose run --rm web`, for example
`docker compose run --rm web npm test`.

## Routes

| Path | Page |
|------|------|
| `/` | Home: search and category cards |
| `/dashboard` | Compare selected countries on selected indicators |
| `/search` | Search countries and indicators |
| `/browse/countries`, `/country/:countryCode` | Country list and detail |
| `/browse/indicators`, `/indicator/:id` | Indicator list and detail |
| `/browse/topics`, `/browse/sources` | All topics and sources with indicator counts |
| `/sources/:source`, `/topics/:topic` | Indicators by source or topic |
| `/about` | Data source, license, privacy |

## Repo layout

```
src/            live app (components/ui = shared MUI components, components/wb = World Bank)
src2/           legacy React 16 app, reference only
docs/           specs, plans, decisions (index: docs/README.md)
public/         static assets
index.html      Vite entry
```

Details: [`ARCHITECTURE.md`](ARCHITECTURE.md). Working rules: [`CODE_CONDUCT.md`](CODE_CONDUCT.md).
AI agents start at [`AGENTS.md`](AGENTS.md).

## Deploy

```bash
npm run build
aws s3 sync build/ s3://<bucket>/ --delete
```

The bucket serves a static website. Configure its error document as `index.html` so deep links
such as `/country/USA` load the app.

## License

Open source, for educational purposes.
