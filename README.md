# Nook — Little Tools PWA (home of Split)

A mobile-first Progressive Web App to track **who owes whom** after hanging out
with friends, when one (or more) people front the bills. Runs fully offline and
stores everything in your browser — Split needs no account and no server.

Split lives inside **Nook**, a small app launcher: the PWA's home screen (`/`)
is a grid of mini-apps, and Split is the first one. See
[Launcher + registry](#launcher--registry-adding-a-new-app) below for how more
apps get added.

## Hub

A second mini-app: your NOW notes, ideas and projects from the private `personal-hub` repo, with
"New idea", "Add note" and "Move stage" saved back as commits. Sign-in uses a GitHub App and one
Vercel function (`api/github/token.ts`). Setup: [docs/hub-setup.md](docs/hub-setup.md).
Design: [docs/features/2026-10-hub-dashboard/spec.md](docs/features/2026-10-hub-dashboard/spec.md);
each note's short "For you" lines come first: [docs/features/2026-11-hub-for-you/spec.md](docs/features/2026-11-hub-for-you/spec.md).

## Pump

A third mini-app: every PHOENIX 2 Pump It Up chart, filtered one-handed at the arcade by mode,
level range, skills (half, run, twist, bracket, drill, gimmick), song type, version and search, plus
the nine skill-title tracks with earned ticks. Works offline; the chart data is bundled.
A chart's sheet links to NEVSISTER's YouTube video of that chart (98 % of singles, 99 % of doubles).
Songs added since the last data update get a gold border and a NEW tag until the next one.
Charts that need PUMP IT UP RISE on Steam carry a RISE tag; Filters › More can hide the RISE songs, and
shows the Half-Double charts, which are off by default.
With one skill picked, a dock chip ranks each level by that skill's % (most first, least first or A–Z),
and the skill's tag shows the %.
A skill filter says how many charts it leaves out because they have no skill data (RISE songs and the newest ones).
Data: `npm run piu:data` rebuilds `src/apps/pump/data/charts.json` from pumpout-db-updates and the
PIU Scores export, then `npm run piu:videos` rebuilds `src/apps/pump/data/videos.json`
([scripts/piu-data/README.md](scripts/piu-data/README.md)).
Design: [docs/features/2026-10-piu-chart-filter/spec.md](docs/features/2026-10-piu-chart-filter/spec.md);
videos: [docs/features/2026-11-pump-chart-videos/spec.md](docs/features/2026-11-pump-chart-videos/spec.md);
NEW mark: [docs/features/2026-11-pump-new-songs/spec.md](docs/features/2026-11-pump-new-songs/spec.md);
RISE songs: [docs/features/2026-12-pump-rise-songs/spec.md](docs/features/2026-12-pump-rise-songs/spec.md);
skill sort: [docs/features/2026-10-pump-skill-sort/spec.md](docs/features/2026-10-pump-skill-sort/spec.md).

## Features

- **Nomnoms** — each hangout is a "Nomnom" in the UI (the code/type is still
  `Night`, unchanged from before the rename — see
  [Design record](docs/features/2026-08-nomnom-launcher/spec.md)).
  Creating one is **deferred**: `/split/new` shows a name field + people editor
  and only enables **Create** once you've typed a name or added a person;
  leaving the page without pressing Create discards the draft. An empty name
  defaults to today's date.
- **Per-item payer** — a different person can pay for each item.
- **Equal split, editable** — costs split equally by default; tweak any share.
- **Autocomplete combobox** — adding people/payers uses a styled, keyboard-
  navigable combobox (`shared/components/Combobox.tsx`) instead of a native
  `<datalist>`, with an inline "Add “name”" option for new names.
- **Common names, remembered automatically** — a name that shows up in 3+
  distinct Nomnoms auto-joins the Common names list (case-insensitive,
  one-time, persisted); you can still add/remove names by hand and a removed
  name is never silently re-added.
- **Netted balances** — a clear "B owes A 50.000 ₫" summary that adds up across
  all active Nomnoms and cancels out opposite debts. Names may hold spaces
  ("Dung Nguyen" and "Dung" are two people with their own rows). Tapping a row
  lists the Nomnoms behind it; a Nomnom that went the other way shows in green
  as "takes off".
- **Nomnoms by month** — Home's Active Nomnoms sit under month headers
  ("November 2026 · 4"); the newest month is open, older ones fold until tapped.
- **Buttons above the phone keyboard** — fixed bottom bars (`BottomBar`) and bottom
  sheets (`DialogContent`) lift by the keyboard's height (`shared/hooks/useKeyboardInset.ts`,
  read from `visualViewport`), and a sheet's `DialogFooter` sticks to its bottom edge.
- **Tick debts off one by one** — each "B owes A" line in a Nomnom has its own
  Paid check. A tick records the amount paid (`night.payments`), so if an item
  is edited later the line reopens showing only what's left. Home balances only
  count unpaid money. Ticking the last line offers to archive the Nomnom (see
  [spec](docs/features/2026-09-per-line-payments/spec.md)).
- **Mark a Nomnom done** — settled Nomnoms move to an Archive (still viewable /
  restorable).
- **Copy for Excel** — a button on Home's "Current balances" card asks **who
  you are** (remembered on this device) and copies who owes you, as
  tab-separated text that pastes straight into Excel: a *Who owes me · Total*
  table, a blank row, then one row per unpaid Nomnom (*Who owes me · Date ·
  Nomnom · Amount*). Same numbers as Home's balances; plain integers and
  `YYYY-MM-DD` dates so Excel reads them in any locale (see
  [spec](docs/features/2026-11-split-excel-copy/spec.md)).
- **Bill photos** — attach a photo of the bill to a Nomnom and tag its lines to
  people. Photos stay on this device and are not included in backups.
- **Backup** — export/import all app data *and* your appearance settings as one
  JSON file (backup v2, see below) to move between devices.
- **Installable PWA** — add to home screen; works offline; light & dark themes,
  plus a fully custom color palette (see
  [Custom palette](#custom-palette-settings--appearance--custom--customize-colors) below).

## How we build

Features run through the `/run-feature` workflow: grilling, a spec, a plan, a build whose strict logic gets tests written first and locked, review, an acceptance check, then a PR. How it works here and what gets strict tests: [docs/workflow.md](docs/workflow.md). The app's words: [GLOSSARY.md](GLOSSARY.md); how the code is written: [CODING_STANDARDS.md](CODING_STANDARDS.md).

## Tech stack

| Concern | Choice |
|---|---|
| Build / dev | Vite + React + TypeScript |
| PWA | `vite-plugin-pwa` (Workbox) |
| UI | Tailwind CSS + shadcn/ui (Radix) |
| State + storage | Zustand + `persist` → `localStorage` |
| Routing | `react-router-dom` (HashRouter) |
| Validation | `zod` (import backups) |
| Tests | Vitest (pure debt-calc logic) |

## Getting started

```bash
npm install
npm run dev        # start dev server (PWA enabled in dev)
npm run build      # type-check + production build
npm run preview    # preview the production build
npm test           # run unit tests
```

Icons are pre-generated in `public/`. The Nook logo (tile grid) is defined in
`public/favicon.svg` and mirrored by the pure renderer in
`scripts/icon-render.mjs` (keep them in sync). To regenerate the PNGs:

```bash
node scripts/generate-icons.mjs
```

## Changing the colors / theme

**All colors live in one place:** `src/index.css`. A theme is one full set of
HSL tokens (`H S% L%`), selected by the `data-theme` attribute on `<html>`:

```css
[data-theme='dark']   { --primary: 250 95% 72%; /* … */ }
[data-theme='coffee'] { --primary: 25 26% 56%;  /* … */ }
```

Change a value in a block and the whole app updates — nothing else hard-codes a
color. Built-in themes: **Default (Violet)** and **Coffee**, each in light/dark.
Users pick palette + mode in **Settings → Appearance** (defaults to Default/Dark).

### Adding your own palette

1. In `src/index.css`, copy a `[data-theme='…']` block and give it a new name.
2. Map your colors. Neutral/brand tokens (`background`, `card`, `primary`,
   `secondary`, `muted`, `accent`, `border`, `input`, `ring`) go by **lightness
   + contrast** — lightest to surfaces, darkest to `primary`, middles to borders.
   `destructive` (red) and `success` (green) go by **meaning** and should stay
   recognizable. Make sure each `*-foreground` contrasts with its background.
3. Register it in `PALETTES` in `src/shared/lib/theme.ts` — it appears in the
   picker.

The **Coffee** palette (`AD8B73 CEAB93 E3CAA5 FFFBE9`) is a worked example: those
four warm tones fill the neutral/brand roles, and an espresso text color, a warm
red, and a muted green were **added** because the source palette has no dark
text, red, or green.

### Custom palette (Settings → Appearance → Custom → Customize colors)

Besides the two built-in themes, users can build their own palette without
touching CSS. Pick **Custom** in the palette picker, then **Customize colors**
opens a guided modal (`src/settings/CustomPaletteDialog.tsx`) asking for just
**6 plain-language colors** — Background, Text, Buttons & highlights, Accents,
Owed/Delete, Settled/Paid. `src/shared/lib/palette.ts` (`deriveTokens`) expands
those 6 into the full **20-token** set the rest of the app already uses (card,
secondary, muted, borders, all the `*-foreground` pairs, …), picking readable
black/white text per color and deriving surface/border shades by lightness.
Custom is a single fixed set — there's no separate light/dark toggle for it,
so the mode switch is hidden while Custom is active. An **Advanced** section
in the same modal lets you export the 6 base colors as a small JSON file or
import one someone else made.

## Launcher + registry (adding a new app)

The app's home screen (`/`) is a **launcher**: an icon grid rendered from a
plain array in `src/launcher/registry.ts`.

```ts
// src/launcher/registry.ts
export const apps: AppEntry[] = [
  { id: 'split', name: 'Split', description: '…', icon: Receipt, to: '/split' },
]
```

To ship a new mini-app:

1. Build it under its own `src/apps/<name>/` folder (own store, pages,
   components — mirror `src/apps/split/`).
2. Add a `<Route>` subtree for it (see `src/apps/split/routes.tsx` for the
   pattern) and mount it in `src/App.tsx`.
3. Add one `AppEntry` to the `apps` array in `src/launcher/registry.ts` — name,
   short description, a `lucide-react` icon, and the app's base route. It
   shows up in the launcher grid automatically; no other wiring needed.

Global concerns (theme/appearance, backup) live in `src/settings/` and apply
across every app, not per-app.

## Project structure

```
src/
  App.tsx                 router: launcher (/) + /split/* + /settings
  main.tsx
  index.css                THEME TOKENS live here
  launcher/
    registry.ts            AppEntry[] — add an app here
    Launcher.tsx            icon grid, reads the registry
  settings/
    Settings.tsx            global Appearance + Backup
    CustomPaletteDialog.tsx  guided 6-color modal + advanced JSON import/export
    backup.ts                buildBackup / parseBackup / applyBackup (v2, v1 migrates in)
  shared/
    ui/                     shadcn primitives (button, input, dialog, select, …)
    components/             PageHeader, HeaderIconLink, EmptyState, ConfirmDialog,
                             MoneyInput, Combobox
    lib/                    utils.ts, theme.ts, palette.ts (color derivation), file.ts, clipboard.ts
  apps/split/
    types.ts                Night, Item, schemas
    routes.tsx               <Route> subtree mounted under /split
    store/useSplitStore.ts   nights, knownNames, promotedNames (Zustand + persist)
    store/useMe.ts           "who you are" for Copy for Excel (persisted, this device only)
    lib/                     calc.ts (pure debt math), excel.ts (Copy for Excel sheet), format.ts, names.ts
    components/              BalanceList, DebtLineList, NightCard, ItemRow, ItemDialog, ParticipantEditor, ExcelCopySheet
    pages/                   SplitHome, NewNomnom, NightDetail, Archive, SplitNames
```

### How balances are computed

`src/apps/split/lib/calc.ts` is pure and unit-tested (`calc.test.ts`):

1. For each item, everyone in the split **except the payer** owes the payer
   their share.
2. Debts are aggregated across all active Nomnoms.
3. Recorded payments (`night.payments`) count as money flowing back, so they
   reduce the matching debt.
4. Opposite debts within a pair are **netted** (A→B and B→A cancel).

## Data & privacy

Everything is stored locally under the `bill-splitter-store` key in
`localStorage` (unchanged since before the launcher refactor, so existing data
survives). Clearing browser data erases it — use **Settings → Backup → Export**
to keep a copy. The name you pick in Copy for Excel lives under `split-me` and
is not part of backups.

### Backup v2

Export produces a single JSON file shaped like:

```json
{
  "version": 2,
  "apps": { "split": { "nights": [...], "knownNames": [...], "promotedNames": [...] } },
  "appearance": { "palette": "default", "mode": "dark", "custom": { "...": "..." } }
}
```

It's **app-aware** (each app's data sits under its own key in `apps`, so more
apps can add their own slice later) and includes your **appearance** choice
(palette, light/dark mode, and the custom colors if you built one), so
restoring a backup also restores how the app looks. Old **v1** backup files
(pre-launcher, just `{ version: 1, knownNames, nights }`) still import — they
get migrated into the v2 shape on the fly (`src/settings/backup.ts`).
