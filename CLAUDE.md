# CLAUDE.md — bill-splitter (Nook)

Nook is a small offline PWA of mini-apps: Split (who owes whom after a Nomnom), Hub (NOW notes and ideas from the personal-hub repo) and Pump (Pump It Up chart filter). Vite + React + TypeScript, Tailwind + shadcn/Radix, Zustand, Vitest. `main` deploys on Vercel, so every change goes through a branch and a PR. Where it stands: `now/bill-splitter.md` in the personal-hub repo (`D:\study\now\` on the Windows PC).

@~/.claude/workflow/rules.md

## Map

| Path | What it holds |
|---|---|
| `src/apps/<app>/` | One folder per mini-app (`split`, `hub`, `pump`): its pages, components, store, and `lib/` with the pure logic and its `*.test.ts` |
| `src/launcher/registry.ts` | The app list the launcher grid renders; a new mini-app adds one entry |
| `src/settings/` | Global appearance (themes, custom palette) and backup |
| `src/shared/` | shadcn primitives (`ui/`), shared components, helpers (`lib/`) |
| `src/index.css` | Every color, as theme tokens |
| `api/` | The one Vercel function (Hub's GitHub token) |
| `scripts/piu-data/` | Rebuilds Pump's bundled chart data |
| `docs/features/<yyyy-mm>-<slug>/` | One folder per feature: `decisions.md`, `spec.md`, `plan.md`, `cases.md`, `test-report.md`, `run.md` |
| `docs/decisions.md` | Project-wide decisions in dated rounds; add a round, old rounds stay as written |
| `docs/workflow.md` | How a change goes from idea to `main` here, and which code gets strict tests |
| `docs/research/`, `docs/adr/`, `docs/archive/` | Dated research; hard-to-reverse decisions; superseded docs |
| `GLOSSARY.md`, `CODING_STANDARDS.md` | The app's words; how the code is written (`/code-review` reads it) |

## Commands

```
npm run dev
npm test
npx vitest run <file>
npx tsc --noEmit
npm run build
```

Dev server, all tests, one test file, type check, production build. `.claude/workflow.json` names the same commands for `/run-feature`.

## Rules

- New features run through `/run-feature <slug>` in a session opened on this folder or its worktree (`docs/workflow.md`).
- A change is done when every doc that describes it says the same thing, including the explainer and workflow pages linked from the NOW note (personal-hub's `docs/agents/doc-sync.md` › bill-splitter).
