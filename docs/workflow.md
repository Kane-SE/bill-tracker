# How we build

Every feature runs through `/run-feature <slug>` (the hybrid workflow; design and decisions HW-01…HW-43 in personal-hub's `docs/features/2026-11-hybrid-workflow/`). Open the Claude Code session **on this folder or its worktree**: the workflow's hooks live in `.claude/settings.json` and don't load from a parent folder.

## The pipeline

| # | Step | Who | Gate after |
|---|---|---|---|
| 1 | grill | you and the main session (`grilling` + `domain-modeling`) | G1 grilling done |
| 2 | spec | main session (`to-spec`), with a Strict seams table | G2 spec approved |
| 3 | plan | Opus subagent (`writing-plans`) | — |
| 4 | build | superpowers subagent build; red tests by the `test-writer` agent | G3 cases approved, per batch |
| 5 | review | `/code-review`, one fix wave | — |
| 6 | accept | `acceptance-check` agent (Sonnet) | G4 acceptance report |
| 7 | pr | push, `/pr`, `gh pr create` | — |
| 8 | retro | main session (`retro`) | — |

Each feature's folder `docs/features/<yyyy-mm>-<slug>/` ends up holding `decisions.md`, `spec.md`, `plan.md`, `cases.md`, `test-report.md` and `run.md`, the run's record (steps, gates, problems, the log of every subagent, its tokens and every hook block). `main` changes only through a PR; Vercel deploys it.

## What gets strict tests here

Strict tests (written first by `test-writer`, approved by you as a cases table, then locked) are for logic with one right answer:
- `src/apps/split/lib/`: debt and payment math (`calc.ts`), Copy for Excel (`excel.ts`), money formatting (`format.ts`), names (`names.ts`), bill drafts
- `src/apps/hub/lib/`: the NOW-note, ideas and projects parsers, dates, view state
- `src/apps/pump/lib/`: filters, ordering, level ranges, labels, URL state

`package.json` and the test config are locked along with the tests from the first red batch on, so a feature that needs a new npm package adds it in its first stub task.

Everything else keeps its usual checks: the Vercel preview, a phone check (layout at 360 px, light and dark, offline after install), screenshots. `test-report.md` lists them as hand checks.
