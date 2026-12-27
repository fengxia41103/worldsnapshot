# Tech

| Layer | Technology |
|-------|-----------|
| UI | React 19, Material UI 9 (`@mui/material`, `@mui/icons-material`), Emotion |
| Build | Vite 7 (`vite.config.js`: aliases, dev server :3000, output `build/`) |
| State | Redux Toolkit 2, `wb` slice |
| Routing | react-router-dom 7 (`createBrowserRouter`) |
| Charts | Highcharts 13 + `highcharts-react-official`, wrapped by `src/components/ui/HighchartGraph` |
| Data | World Bank API v2, fetched in the browser |
| Tests | Vitest 4 + Testing Library, jsdom (`src/setupTests.js`) |
| Lint/format | ESLint 9 flat config (`eslint.config.js`), Prettier 3 with import sorting, Husky 9 + lint-staged |
| Package manager | npm (`package-lock.json`), Node 22 (`.nvmrc`) |
| Hosting | S3 static website |
| Local dev | Docker Compose |

## Common commands

```bash
docker compose up --build   # http://localhost:3000
npm run dev | test | build | lint | format
python3 scripts/check_docs.py [--fix-index]
```

## Guardrails (see CODE_CONDUCT.md)

- Function components and hooks. No new class components.
- Handle API failures visibly. Check `response.ok` and `data[0].message`.
- MUI 9 APIs: `Grid size={...}`, `slotProps`, layout props in `sx`.
- No secrets in code or images.
- `src2/` is read-only legacy.
