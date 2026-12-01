# Coding standards — bill-splitter (Nook)

How the code here is written. `/code-review` reads this file.

## Tidy First

Keep tidying and behaviour changes in separate commits (Kent Beck, *Tidy First?*). A tidying commit (rename, extract, move, reorder, delete dead code) changes no behaviour and passes the tests before and after. A behaviour commit changes no structure beyond what the behaviour needs. When a change needs both, tidy first, commit, then change the behaviour.

## Structure

- **Pure logic lives in a mini-app's `lib/`** (`src/apps/<app>/lib/`), next to its `*.test.ts`. No React, no DOM, no store and no clock inside it: callers pass data and dates in. Vitest runs in Node, so a test that needs a DOM is a sign the logic belongs in `lib/`.
- **A new mini-app** gets its own `src/apps/<name>/` mirroring `src/apps/split/` (store, pages, components, `routes.tsx`), its routes mounted in `src/App.tsx`, and one entry in `src/launcher/registry.ts`. Nothing else should need wiring.
- **Global concerns** (appearance, backup) live in `src/settings/` and apply to every mini-app.
- **Every color is a token** in `src/index.css`; components use the Tailwind token classes and never a hard-coded color. A new palette is registered in `PALETTES` (`src/shared/lib/theme.ts`).
- **UI primitives are the shadcn ones** in `src/shared/ui/`. Follow their patterns; don't add another UI library. (`components.json` still points at `@/components/ui`; the code lives in `@/shared/ui`.)
- **Stored data keeps its keys**: Split's store stays under `bill-splitter-store` and Me under `split-me`, so existing users keep their data. A shape change migrates old data on load, as backup v1 → v2 does in `src/settings/backup.ts`.

## TypeScript

- New code is strictly typed, with no `any` (the one existing cast is in `src/test/setup.ts`).
- Check anything from outside before using it: a Backup goes through its `zod` schema (`src/settings/backup.ts`); Hub's GitHub responses go through the checks in `src/apps/hub/github/client.ts`. New outside data gets one or the other.
- Import through the `@/` alias, not long relative paths.
- Names follow `GLOSSARY.md`: Nomnom in the UI and docs, `Night` in code until a rename is decided.

## Tests

- Logic in `lib/` gets tests in the file beside it.
- Amounts are whole đồng: debts are rounded, and an equal split hands out the rounding remainder (`calc.ts`). A money test names its amounts in the test title.
- Anything a test can't reach (phone layout, offline after install, the camera, how it looks) gets a hand check written in the feature's `test-report.md`.
