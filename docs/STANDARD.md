# Documentation standard

How knowledge is kept in this repo, for people and AI agents. The index of every document is
[`README.md`](README.md) (generated). `scripts/check_docs.py` enforces the rules marked **(checked)**.

## Four kinds of knowledge, four homes

| Kind | Answers | Location | Lifetime |
|------|---------|----------|----------|
| **Spec** | What does the system do now? | `docs/specs/<feature>.md` | Lives as long as the feature. Updated in the same PR as any behavior change. |
| **Plan** | How do we get there? | `docs/plans/backlog/`, `active/`, then `completed/` | One per piece of work. Moves through the three folders. |
| **Decision** | Why did we choose this? | `docs/decisions/` | Durable. Superseded, never deleted. |
| **Design** | What does it look like? | `docs/design/` | Diagrams and legacy notes. |

`docs/archive/` holds old retrospectives. `ARCHITECTURE.md` (repo root) is the system map.
`AGENTS.md` is the agent entry point: a table of contents, at most 150 lines **(checked)**.

`docs/plans/completed/` and `docs/archive/` are listed in `.aiexclude`, so agents do not load them
by default. Shipping a plan promotes what matters out of it. The generated index still lists every
completed plan.

## Plan lifecycle

```
backlog/  --start-->  active/  --ship-->  completed/
                                          (implemented | abandoned | superseded)
```

The `status` in the front matter must match the folder **(checked)**.

1. **Spec first.** A plan opens with an Intent and EARS acceptance criteria, reviewed before code.
2. **Build.** Keep a dated Progress log in the plan.
3. **Ship.** The PR that completes the plan also moves it to `completed/`, sets
   `status: implemented`, fills in `## Outcome` **(checked)**, updates the spec, writes durable
   choices into `docs/decisions/`, and regenerates the index.
4. **Abandon.** Move to `completed/` with `status: abandoned` or `superseded` and a short Outcome.

## Front matter

Every file under `docs/plans/**` and `docs/specs/` starts with front matter **(checked)**.

Plan:

```yaml
---
title: Short title
type: plan
jira: none                 # or a ticket id like ABC-123
status: active             # backlog | active | implemented | abandoned | superseded
owner: fengxia
branch: feat/x             # optional
spec: docs/specs/x.md      # optional
decisions: []              # optional: files in docs/decisions/
legacy: true               # only on plans written before this standard
---
```

Spec:

```yaml
---
title: Feature name
type: spec
status: living
owner: fengxia
last_verified: 2026-12-27  # older than 90 days warns
plans: []                  # plans that shaped it
code: [src/views/Home/]    # paths must exist
---
```

## Decisions

One file per decision, named after the choice. Open with status and date, then Context, Decision,
Consequences. When replaced, add `Superseded by: <link>` at the top and keep the file.

## Keeping it fresh

- Links in `docs/`, `AGENTS.md`, `ARCHITECTURE.md` and `CODE_CONDUCT.md` must resolve **(checked)**.
- `*-plan.md` or `*_SUMMARY.md` files outside `docs/plans/` and `docs/archive/` fail **(checked)**.
- A rule that reviews keep catching moves up: review comment, then a line here or in
  `CODE_CONDUCT.md`, then a check in `scripts/check_docs.py`.

## Spec and plan standard

- **Intent**: `As a <role>, I want <capability>, so that <value>.`
- **Acceptance criteria**: EARS, one testable `SHALL` per line:
  - Ubiquitous: `THE SYSTEM SHALL <response>.`
  - Event: `WHEN <trigger> THE SYSTEM SHALL <response>.`
  - State: `WHILE <state> THE SYSTEM SHALL <response>.`
  - Unwanted: `IF <condition> THEN THE SYSTEM SHALL <response>.`
  - Optional: `WHERE <feature> THE SYSTEM SHALL <response>.`
- **Design and tasks**: prose, tables and a checkbox list.
- Use Gherkin only where a spec doubles as an executable test. Use RFC 2119 for API contracts.

A plan has this shape: front matter, Intent, Acceptance criteria, Design, Tasks, Progress log,
and at the end Outcome. Keep secrets out of every doc.
