# Decisions

Project-wide decisions, in dated rounds. Add a round; old rounds stay as written. A feature's own decisions live in its folder (`docs/features/<yyyy-mm>-<slug>/decisions.md`); hard-to-reverse ones also get an ADR in `adr/`.

## Round 1 — adopting the hybrid workflow (2026-11-23)

Decided in personal-hub (`docs/features/2026-11-hybrid-workflow/decisions.md`, HW-01…HW-30 on 2026-11-20, HW-31…HW-43 on 2026-11-23). What they mean here:

| # | Decision | From |
|---|---|---|
| 1 | Features run through `/run-feature`: grill, spec, plan, build, review, accept, pr, retro, with four gates | HW-08, HW-13, HW-15 |
| 2 | Strict tests only for logic with one right answer (`docs/workflow.md` lists where); a separate Opus `test-writer` writes them from the spec's worked examples; you approve a cases table; hooks then lock them | HW-02…HW-07 |
| 3 | Commits only with the type check and the whole suite green (a hook checks); tidying and behaviour in separate commits (`CODING_STANDARDS.md`) | HW-17 |
| 4 | The same doc skeleton as the other projects: `CLAUDE.md` map, `GLOSSARY.md`, `CODING_STANDARDS.md`, `docs/workflow.md`, this file, `docs/adr/`, `docs/research/`, `docs/archive/` | HW-20, HW-21 |
| 5 | Research moves to `docs/research/<yyyy-mm>-<topic>.md` after PR #13 merges | HW-22 |
| 6 | Each run records versions, tokens, gate waits, hook blocks and bugs found within 30 days, so the workflow itself can be measured | HW-33…HW-38 |
