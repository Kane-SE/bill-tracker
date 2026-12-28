# Pump: RISE songs in the list, with the v1.03 and v1.04 songs — Design

**Date:** 2026-12-28 · **Status:** built and verified 2026-12-28, PR open · small change, no separate plan
**Branch:** `feature/pump-phoenix2-1.04`
**Changes:** decision 4 of [`../2026-10-piu-chart-filter/spec.md`](../2026-10-piu-chart-filter/spec.md) (RISE songs no longer hidden) · decision 2 of [`../2026-11-pump-new-songs/spec.md`](../2026-11-pump-new-songs/spec.md) (what counts as new)

## Problem

You asked for the new songs, both the arcade ones and the ones you only unlock by owning PUMP IT UP RISE on Steam. You also said Pump has no RISE songs yet.

It had 25 of them, hidden. **Filters › More › Show Steam Link charts** was off by default (October's D4), its name doesn't say RISE, and a RISE song looked like any other once it showed. The data also stopped at v1.02, so the 21 songs added since were missing.

## What the game added

| Patch | Arcade songs | RISE songs |
|---|---|---|
| [v1.03.0](https://piugame.com/phoenix2_notice?sca=update&wr_id=359), 24 Nov 2026 | 7: I DONT CARE, Storm Chaser, ::POINT_NEMO::, Passacaglia II, ELEVATE, ULTRA SYNERGY MATRIX, Bamboo | 4: untitled, Time wanderer, Whitemare, Eagle Strike |
| [v1.04.0](https://piugame.com/phoenix2_notice?sca=update&wr_id=362), 23 Dec 2026 | 10: I Did It, BUBBLE GUM, Embrace of Zephyr, Fantasia Sonata Revenge, Save Yourself, Umikaze Moment, Onslaught, futuristic clock, Skyfall, Shinonome | none |

RISE songs sit in a channel of their own in the arcade. To play them you link your AM-PASS to a Steam account that owns RISE ([official page](https://www.piugame.com/game_info/steam.php)). Half-Double charts need the same link, also on songs everyone has. Songs from RISE's paid DLC would need that DLC too; neither notice adds one.

## Decisions

| # | Decision | Whose |
|---|---|---|
| 1 | Pump moves to **PHOENIX 2 v1.04.0**, which brings v1.03.0 with it: 17 arcade songs and 4 RISE songs. | yours |
| 2 | **RISE songs show by default**, all 29 of them (238 Single and Double charts). You looked for them and couldn't find them, so hiding them was the wrong default. | my call, from what you asked |
| 3 | A **RISE tag** on every chart that needs RISE on Steam: top-left on a grid tile, after the title on a list row. It is neutral, not a colour: gold means NEW and purple means level, selected skill and earned title. With both tags on a row, NEW comes first. | my call |
| 4 | The chart sheet says **"Needs RISE on Steam, linked to your AM-PASS"** instead of "Needs Steam Link". | my call |
| 5 | **RISE is a choice of its own under Version**, last in the row, like its own channel in the arcade. The 25 RISE songs Pump already had move there from PHOENIX 2. | my call |
| 6 | New switch **Hide RISE songs** in Filters › More, for a machine or a day without your linked AM-PASS. While it's on, the RISE choice under Version disappears, and an empty list offers "Remove hide RISE". | my call |
| 7 | **Half-Double charts stay hidden by default.** "Show Steam Link charts" becomes **Show Half-Double charts**, because that is all it does now. Showing all 823 would add an extra mode to songs you know as Single and Double. | my call |
| 8 | **NEW marks every song added since Pump's previous data**, here v1.02, and each sheet names the song's own patch ("New in v1.03.0"). Under November's rule only the latest patch counts, so the 11 songs of v1.03, which Pump skipped, would never have been marked. | my call |
| 9 | **A notice when a skill filter leaves charts out**, like "127 charts left out: no skill data". It counts the charts that pass every other filter but have no skill data, so a RISE or new song never just goes missing. One line above the list, and above "No charts match." too. Picking only gimmick shows none: that tag comes from the official title lists, not from skill data. | the notice is yours; its place and words are my call |

## Saved filters and presets

They keep working. What they show changes only where RISE songs are involved:

| Saved filter | Now |
|---|---|
| Without "Show Steam Link charts" | Also shows RISE songs |
| With "Show Steam Link charts" (`sl=1`) | Same charts as before: RISE songs and Half-Double |
| Version PHOENIX 2 | No longer includes the RISE songs; add RISE to get them back |

`sl=1` keeps its name in the URL and now means Half-Double. `nr=1` hides RISE songs.

## The data

| | v1.02 | v1.04 |
|---|---|---|
| Songs | 675 | 696 |
| Charts | 5,494 | 5,708 |
| RISE songs (their Single and Double charts) | 25 (206) | 29 (238) |
| Half-Double charts | 790 | 823 |
| Singles and Doubles without skill data | 267 | 448 |
| Charts in the list by default | 4,498 | 4,885 |
| Charts with a video | 4,510 | 4,868 |

No chart was removed or re-rated.

**No skill data yet** for any of the 21 new songs or any RISE song: piucenter hasn't analysed them. Their sheets say so. A skill filter leaves them out, and the list says how many (decision 9). They get skills on a later `npm run piu:data`, once PIU Scores has the numbers.

### What the build had to learn

pumpout-db-updates filled in its history in December, so its newer file has rows the build had never met:

- **PRO and PRO 2** as debut games. They go under FIESTA~FIESTA 2, where the arcade's own zone list has them. That moves Kitty Cat there; it also gains its song art, so all 696 songs have art.
- **BPMs of older versions.** The build now takes the BPM of the latest version up to the pinned one, not the last row in the file.
- **Card art of songs PHOENIX 2 doesn't have.** The build skips it.

### Two video mistakes fixed

- **Explainers.** NEVSISTER now also uploads "BPM Changes Explained" videos. 13 of the 14 read as ordinary chart videos, and as the newest ones they replaced the real video (The Devil D22, for one). Titles with "explained" are skipped.
- **`PNX` for `PNX1`.** Nine titles write the chart's PHOENIX level as `(PNX D20)`. Hi Bi D22 linked to the D21 video because of it, also in the live app. Both spellings are read now.

## Not in this change

- **An "I own RISE" setting.** Hide RISE songs is an ordinary filter: Pump remembers it, and a preset can hold it.
- **A NEW filter or sort**, as in November.
- **Videos for X Treme** (its 7 Singles and Doubles). NEVSISTER spells it "X-Tream", an older gap.

## Verified

2026-12-28, on the dev server at 375×812:

| Check | Result |
|---|---|
| Tests, types, build | 591 tests pass (565 before), `tsc --noEmit` clean, `vite build` OK |
| Songs against the two official notices | The same 21 songs, each under its own patch |
| "Needs RISE" against RISE songs | Outside Half-Double they are the same charts, none missing or extra (a test pins it) |
| Song art | All 209 images on GitHub exist at the pinned commit; the 22 new ones load |
| Grid in dark and light; list in dark, light and Coffee | RISE and NEW read clearly together; no sideways scroll; no console errors |
| RISE tag contrast in the four built-in themes | Text at least 9.3:1; outline 2.9:1 in Coffee and at least 3.4:1 in the others |
| Hide RISE songs, with Version XX and RISE picked | 1,079 → 841 charts: exactly the 238 RISE ones go. The RISE choice under Version goes too, and the URL becomes `v=xx&nr=1` |
| Show Half-Double charts | The HD chip appears; Bamboo's HD charts carry the RISE tag and its other charts don't |
| Left-out notice, in grid, list and an empty list | run alone: 448 charts, every Single and Double without skill data. Only RISE songs: 238, above "No charts match." With Half-Doubles: 1,271. Gimmick: no notice. It reads clearly in the four built-in themes, stays on one line at 320 px, and stays in sight when you switch views at the top of the list |
| Chart sheets | Whitemare HD14, Bamboo HD18, Onslaught D21 and Eagle Strike S21 name the right patch and what they need; Gargoyle S4 shows no such lines |

Not checked: a real phone, the installed PWA, and a custom palette.
