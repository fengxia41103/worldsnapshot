# Code Conduct

Working rules for people and AI agents. Mandatory.

## Testing

- Run `npm test` before and after a change. Add tests for new logic and components (Vitest +
  Testing Library, files named `*.test.js(x)` next to the code).
- A bug fix starts with a test that fails.
- Do not delete a failing test to get green. Fix it or say why it is wrong.

## Commit discipline

- Conventional commits: `feat(scope): subject`, 50 characters max, imperative, no trailing period.
  Types: feat, fix, docs, style, refactor, test, chore. Template: `commit.template`.
- One logical change per commit. Body explains what and why.
- Husky runs Prettier on staged files. If it reformats, re-stage and commit again.
- Never commit `.env*`, tokens or `build/`. Commit `package-lock.json` together with `package.json`.
- No force push, no `reset --hard` on shared branches.

## Documentation discipline

- Behavior change: update the matching `docs/specs/` file in the same PR.
- New work of more than a few hours: write a plan in `docs/plans/active/` first (Intent, EARS
  criteria, design, tasks).
- When a plan ships: move it to `docs/plans/completed/`, set `status: implemented`, fill in
  `## Outcome`, update the spec, record durable choices in `docs/decisions/`.
- No `*-plan.md` or `*_SUMMARY.md` files outside `docs/plans/` and `docs/archive/`.
- Run `python3 scripts/check_docs.py --fix-index` and commit the regenerated `docs/README.md`.
- Details: [`docs/STANDARD.md`](docs/STANDARD.md).

## JavaScript

- Function components and hooks. No new class components.
- Material UI 9 for UI. Charts through `@Components/ui/HighchartGraph`.
- MUI 9 APIs only: `Grid size={...}`, `slotProps`, layout props in `sx`.
- Use the path aliases from `vite.config.js`. Imports are sorted by Prettier.
- Prettier: 80 columns, double quotes, trailing commas. ESLint: `eslint.config.js`
  (recommended, react-hooks, react-refresh, prettier).
- `PropTypes` on components that take props. Default values as default parameters.

## Data and errors

- Check `response.ok` and the World Bank error envelope (`data[0].message`) on every fetch.
- Show the user a loading, empty or error state. Do not only `console.error`.
- Null values from the API stay `null`. Do not turn them into 0.
- Keep Redux for World Bank reference data. Per-view state stays in the component.

## What not to do

- Do not edit, import from, or copy patterns out of `src2/`.
- Do not add a chart or UI library. Use MUI and `HighchartGraph`.
- Do not bring back `@fengxia41103/storybook`.
- Do not add dependencies without a reason in the PR description.
- Do not put secrets in code, Dockerfiles, compose files or docs.

## PR process

1. Branch from the working branch, small PRs.
2. `npm test`, `npm run lint`, `npm run build` and `python3 scripts/check_docs.py` pass.
3. Describe what changed and how you checked it. Screenshots for UI changes.
