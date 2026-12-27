# UI is Material UI plus Highcharts, with local wrappers

Status: accepted, 2026-12-27

## Context

The app used `@fengxia41103/storybook`, a personal component library installed from a local
`yalc` copy. It is deprecated, pinned the app to MUI 5, React 18 and Highcharts 10, and broke
fresh clones (no `.yalc/` in git). The sister project `cwis-sfdc-management` uses React 19,
Material UI 9 and Highcharts 13 through `highcharts-react-official`, on Vite.

## Decision

- Use the same stack as `cwis-sfdc-management`: React 19, `@mui/material` 9, `@mui/icons-material`,
  Emotion, Highcharts 13 with `highcharts-react-official`, Vite and Vitest.
- Replace the six storybook components that the live app used with small local components in
  `src/components/ui/`: `HighchartGraph`, `Glossary`, `GlossaryDT`, `ChipListWithClickToggle`,
  `NotFoundView`, `SimpleSnackbar`. They keep the same props, so call sites only changed imports.
- Delete code that only served the storybook era and was not routed (`Get`, `PollResource`,
  `ShowResource`, `ProtectedRoute`, `restful-react`, `index_old.jsx` files).

## Consequences

- No private or local packages. `npm ci` works on a fresh clone and in Docker.
- New shared UI goes into `src/components/ui/`, not into a separate library.
- `HighchartGraph` no longer draws through `new Highcharts.Chart(id)`; it uses
  `HighchartsReact`, so React owns the chart lifecycle. Its options builder is pure and tested.
- MUI 9 removed `Grid item`, `InputProps` and `PaperProps`. The call sites were migrated.
