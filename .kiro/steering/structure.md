# Structure

```
worldsnapshot/
├── src/                    # live app (Vite)
│   ├── main.jsx, App.jsx   # entry; App loads countries + indicators into Redux
│   ├── routes.jsx          # route table and side-nav items
│   ├── components/ui/      # shared MUI/Highcharts building blocks
│   ├── components/common/  # FilterDrawer
│   ├── components/wb/      # World Bank components
│   ├── layouts/            # MainLayout, NavBar, NavBarItem, TopBar
│   ├── models/             # Redux store + `worldbank` slice
│   ├── views/              # route-level pages (Home, Dashboard, SearchResults, ...)
│   ├── theme/              # MUI theme
├── src2/                   # LEGACY React 16 app, reference only
├── index.html              # Vite entry
├── public/                 # static assets
├── docs/                   # knowledge base; index = docs/README.md (generated)
├── scripts/check_docs.py   # docs check (CI + pre-commit)
├── Dockerfile, docker-compose.yml   # local dev
├── AGENTS.md, ARCHITECTURE.md, CODE_CONDUCT.md
```

## Where new code goes

- **New page** -> `src/views/<Name>/index.jsx`; add the route in `src/routes.jsx`.
- **New World Bank component** -> `src/components/wb/<Name>/index.jsx`.
- **Generic UI component** -> `src/components/ui/<Name>/index.jsx` with a test in `ui.test.jsx`.
- **Shared state** -> the `wb` slice in `src/models/worldbank/index.js`. Add a slice only for a new domain.
Use aliases (`@Components`, `@Views`, `@Layouts`, `@Models`, `@/`).

## Docs standard

Plans: `docs/plans/active/<slug>-plan.md` (front matter, Intent, EARS criteria, design, tasks,
progress log, Outcome). Specs: `docs/specs/<feature>.md`. Rules: `docs/STANDARD.md`.
`python3 scripts/check_docs.py --fix-index` regenerates the index.
