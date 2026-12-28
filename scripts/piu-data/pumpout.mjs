import { fold } from './fold.mjs'

/**
 * Reads the pumpout SQLite for one game version. A song or chart is present
 * when its latest operation among the version's ancestors is not DELETE; its
 * level is its latest rating among the ancestors (research.md §6.2).
 */

const DELETE = 2
const KEEP_MODES = new Set(['S', 'D', 'HDB'])
const LABEL = { ucs: 'UCS', premium: 'PREMIUM MODE EXCLUSIVE', steamLink: 'STEAM LINK EXCLUSIVE' }

/**
 * First appearance mix (pumpout `mix.internalTitle`) → P2 Series Zone group.
 * PRO and PRO 2 go to FIESTA because the arcade's own zone list has them there.
 */
export const SERIES_BY_MIX = {
  'The 1st Dance Floor': '1st~ZERO', '2nd Ultimate Remix': '1st~ZERO', '3rd O.B.G': '1st~ZERO',
  'The O.B.G / Season Evolution': '1st~ZERO', 'The Collection': '1st~ZERO', 'The Perfect Collection': '1st~ZERO',
  Extra: '1st~ZERO', 'The Premiere': '1st~ZERO', 'The Prex': '1st~ZERO', 'The Rebirth': '1st~ZERO',
  'The Premiere 2': '1st~ZERO', 'The Prex 2': '1st~ZERO', 'The Premiere 3': '1st~ZERO', 'The Prex 3': '1st~ZERO',
  Exceed: '1st~ZERO', 'Exceed 2': '1st~ZERO', Zero: '1st~ZERO',
  'NX / New Xenesis': 'NX~NXA', 'NX2 / Next Xenesis': 'NX~NXA', 'NX Absolute': 'NX~NXA',
  Fiesta: 'FIESTA~FIESTA 2', 'Fiesta EX': 'FIESTA~FIESTA 2', 'Fiesta 2': 'FIESTA~FIESTA 2',
  PRO: 'FIESTA~FIESTA 2', 'PRO 2': 'FIESTA~FIESTA 2',
  Infinity: 'PRIME', Prime: 'PRIME', 'Prime JE': 'PRIME',
  'Prime 2': 'PRIME 2', XX: 'XX', Phoenix: 'PHOENIX', 'Phoenix 2': 'PHOENIX 2',
}

/** pumpout category → P2 channel. P2 has no J-Music channel; PIU Scores folds it into World Music. */
export const CHANNEL_BY_CATEGORY = {
  'K-POP': 'K-POP', 'WORLD MUSIC': 'WORLD MUSIC', ORIGINAL: 'ORIGINAL',
  'J-MUSIC': 'WORLD MUSIC', XROSS: 'XROSS', RISE: 'RISE',
}

export const CUT_BY_NAME = { 'Short Cut': 'SHORTCUT', Arcade: 'ARCADE', Remix: 'REMIX', 'Full Song': 'FULLSONG' }

const ANC = 'anc AS (SELECT ancestorId, ancestorSortOrder FROM _derived_versionAncestor WHERE versionId = :v)'

const LIVE_SONGS_CTE = `sv AS (SELECT s.songId, s.operationId,
         ROW_NUMBER() OVER (PARTITION BY s.songId ORDER BY a.ancestorSortOrder DESC, s.operationId DESC) rn
       FROM songVersion s JOIN anc a ON a.ancestorId = s.versionId),
live_songs AS (SELECT songId FROM sv WHERE rn = 1 AND operationId <> ${DELETE})`

const STATE_SQL = `
WITH ${ANC},
${LIVE_SONGS_CTE},
cv AS (SELECT cv.chartId, cv.operationId,
         ROW_NUMBER() OVER (PARTITION BY cv.chartId ORDER BY a.ancestorSortOrder DESC, cv.operationId DESC) rn
       FROM chartVersion cv JOIN anc a ON a.ancestorId = cv.versionId),
live_charts AS (SELECT ch.chartId, ch.songId FROM cv JOIN chart ch ON ch.chartId = cv.chartId
                WHERE cv.rn = 1 AND cv.operationId <> ${DELETE} AND ch.songId IN (SELECT songId FROM live_songs)),
rv AS (SELECT crv.chartId, crv.chartRatingId,
         ROW_NUMBER() OVER (PARTITION BY crv.chartId ORDER BY a.ancestorSortOrder DESC) rn
       FROM chartRatingVersion crv JOIN anc a ON a.ancestorId = crv.versionId)
SELECT lc.chartId AS chartId, lc.songId AS songId, mo.internalAbbreviation AS mode, d.value AS level
FROM live_charts lc
JOIN rv ON rv.chartId = lc.chartId AND rv.rn = 1
JOIN chartRating cr ON cr.chartRatingId = rv.chartRatingId
JOIN mode mo ON mo.modeId = cr.modeId
JOIN difficulty d ON d.difficultyId = cr.difficultyId`

const LIVE_SONGS_SQL = `WITH ${ANC},
${LIVE_SONGS_CTE}
SELECT songId FROM live_songs`

/** The versions this one was patched from, nearest first, then itself at the top. */
const LINE_SQL = `
SELECT a.ancestorId AS id, v.internalTitle AS title
FROM _derived_versionAncestor a JOIN version v ON v.versionId = a.ancestorId
WHERE a.versionId = :v ORDER BY a.ancestorSortOrder DESC`

const LABELS_SQL = `
WITH ${ANC},
lv AS (SELECT clv.chartLabelId, clv.operationId,
         ROW_NUMBER() OVER (PARTITION BY clv.chartLabelId ORDER BY a.ancestorSortOrder DESC, clv.operationId DESC) rn
       FROM chartLabelVersion clv JOIN anc a ON a.ancestorId = clv.versionId)
SELECT cl.chartId AS chartId, l.internalTitle AS label
FROM lv JOIN chartLabel cl ON cl.chartLabelId = lv.chartLabelId JOIN label l ON l.labelId = cl.labelId
WHERE lv.rn = 1 AND lv.operationId <> ${DELETE}`

const CATEGORY_SQL = `
WITH ${ANC},
scv AS (SELECT scv.songId, scv.songCategoryId,
          ROW_NUMBER() OVER (PARTITION BY scv.songId ORDER BY a.ancestorSortOrder DESC) rn
        FROM songCategoryVersion scv JOIN anc a ON a.ancestorId = scv.versionId)
SELECT scv.songId AS songId, c.internalTitle AS category
FROM scv JOIN songCategory sc ON sc.songCategoryId = scv.songCategoryId JOIN category c ON c.categoryId = sc.categoryId
WHERE scv.rn = 1`

const CARDS_SQL = `
WITH ${ANC},
cv AS (SELECT cv.songCardId, cv.operationId,
         ROW_NUMBER() OVER (PARTITION BY cv.songCardId ORDER BY a.ancestorSortOrder DESC, cv.operationId DESC) rn
       FROM songCardVersion cv JOIN anc a ON a.ancestorId = cv.versionId)
SELECT c.songId AS songId, c.path AS path
FROM cv JOIN songCard c ON c.songCardId = cv.songCardId
WHERE cv.rn = 1 AND cv.operationId <> ${DELETE}
ORDER BY c.songId, c.sortOrder, c.songCardId`

// First appearance of any kind (INSERT, EXISTS, REVIVE, CROSS …): 49 songs, such as
// INFINITY's Kitty Cat, only ever arrived by CROSS.
const DEBUT_SQL = `
SELECT sv.songId AS songId, m.internalTitle AS mix
FROM songVersion sv JOIN version v ON v.versionId = sv.versionId JOIN mix m ON m.mixId = v.mixId
WHERE sv.operationId <> ${DELETE}
ORDER BY sv.songId, m.sortOrder, v.sortOrder`

const SONGS_SQL = 'SELECT s.songId AS songId, s.internalTitle AS title, c.internalTitle AS cut FROM song s JOIN cut c ON c.cutId = s.cutId'
const TITLES_SQL =
  'SELECT st.songId AS songId, l.code AS lang, st.title AS title FROM songTitle st JOIN language l ON l.languageId = st.languageId ORDER BY st.songTitleId'
const ARTISTS_SQL =
  'SELECT sa.songId AS songId, a.internalTitle AS name FROM songArtist sa JOIN artist a ON a.artistId = sa.artistId ORDER BY sa.songId, sa.sortOrder'
const STEPS_SQL =
  'SELECT cs.chartId AS chartId, s.internalTitle AS name FROM chartStepmaker cs JOIN stepmaker s ON s.stepmakerId = cs.stepmakerId ORDER BY cs.chartId, cs.sortOrder'
// The last row per song wins: undated rows first, then the BPM of each version up to this one, latest last.
const BPM_SQL = `
WITH ${ANC}
SELECT b.songId AS songId, b.bpmMin AS bpmMin, b.bpmMax AS bpmMax
FROM songBpm b
LEFT JOIN (SELECT bv.songBpmId, MAX(a.ancestorSortOrder) AS at
           FROM songBpmVersion bv JOIN anc a ON a.ancestorId = bv.versionId GROUP BY bv.songBpmId) d ON d.songBpmId = b.songBpmId
ORDER BY b.songId, d.at IS NOT NULL, d.at, b.songBpmId`

/** Card path → image host (0 = pumpout's site, 1 = the pinned GitHub commit; Phoenix cards are only there) and file name. */
export function cardImage(path) {
  const m = /^\/img\/card\/([^/]+\.png)$/.exec(path)
  if (!m) throw new Error(`Unknown card path "${path}"`)
  return { host: /^Phoenix2?_/.test(m[1]) ? 1 : 0, file: m[1] }
}

function all(db, sql, params = {}) {
  const st = db.prepare(sql)
  st.bind(params)
  const rows = []
  while (st.step()) rows.push(st.getAsObject())
  st.free()
  return rows
}

function groupBy(rows, key, value) {
  const out = new Map()
  for (const r of rows) {
    if (!out.has(r[key])) out.set(r[key], [])
    out.get(r[key]).push(value ? r[value] : r)
  }
  return out
}

/**
 * `newSince`: the version the app showed before. Songs that arrived after it are new;
 * without it, only songs that arrived in `version` itself are.
 */
export function readPumpout(db, { version, prevVersion, newSince }) {
  const state = all(db, STATE_SQL, { ':v': version })
  const prev = new Map(all(db, STATE_SQL, { ':v': prevVersion }).map((r) => [r.chartId, r.level]))
  const labels = groupBy(all(db, LABELS_SQL, { ':v': version }), 'chartId', 'label')
  const steps = groupBy(all(db, STEPS_SQL), 'chartId', 'name')

  const kept = state.filter((r) => KEEP_MODES.has(r.mode) && !(labels.get(r.chartId) ?? []).includes(LABEL.ucs))
  const charts = kept.map((r) => {
    const ls = labels.get(r.chartId) ?? []
    const p = prev.get(r.chartId)
    return {
      id: r.chartId,
      songId: r.songId,
      mode: r.mode,
      level: r.level ?? null,
      prevLevel: p != null && p !== r.level ? p : null,
      premium: ls.includes(LABEL.premium),
      steamLink: ls.includes(LABEL.steamLink),
      stepArtist: steps.get(r.chartId)?.join(' & ') ?? null,
    }
  })
  return { songs: readSongs(db, version, new Set(charts.map((c) => c.songId)), arrivals(db, version, newSince)), charts }
}

const liveSongs = (db, version) => new Set(all(db, LIVE_SONGS_SQL, { ':v': version }).map((r) => r.songId))

/**
 * Song id → the patch it arrived in ("1.04.0"), for every song live in a version after
 * `newSince` but not in `newSince`. An update that skips a patch still names each song's own.
 */
function arrivals(db, version, newSince) {
  const line = all(db, LINE_SQL, { ':v': version }) // this version first, then back in time
  const from = newSince === undefined ? 1 : line.findIndex((v) => v.id === newSince)
  if (newSince !== undefined && from < 1) throw new Error(`newSince ${newSince} is not a version before ${version}`)
  const patchOf = new Map()
  if (!line[from]) return patchOf // the first version of all: nothing to compare with
  const before = liveSongs(db, line[from].id)
  for (const v of line.slice(0, from).reverse()) {
    for (const id of liveSongs(db, v.id)) if (!before.has(id) && !patchOf.has(id)) patchOf.set(id, v.title.replace(/^v/, ''))
  }
  return patchOf
}

function readSongs(db, version, ids, newIn) {
  const titles = groupBy(all(db, TITLES_SQL), 'songId')
  const artists = groupBy(all(db, ARTISTS_SQL), 'songId', 'name')
  const category = new Map(all(db, CATEGORY_SQL, { ':v': version }).map((r) => [r.songId, r.category]))
  const debut = new Map()
  for (const r of all(db, DEBUT_SQL)) if (!debut.has(r.songId)) debut.set(r.songId, r.mix)
  const card = new Map()
  for (const r of all(db, CARDS_SQL, { ':v': version })) if (ids.has(r.songId) && !card.has(r.songId)) card.set(r.songId, cardImage(r.path))
  const bpm = new Map()
  for (const r of all(db, BPM_SQL, { ':v': version })) bpm.set(r.songId, [r.bpmMin, r.bpmMax])

  const songs = new Map()
  for (const s of all(db, SONGS_SQL)) {
    if (!ids.has(s.songId)) continue
    const rows = titles.get(s.songId) ?? []
    const ko = rows.find((t) => t.lang === 'kr')?.title ?? null
    const cat = category.get(s.songId)
    if (cat !== undefined && !(cat in CHANNEL_BY_CATEGORY)) throw new Error(`Unknown pumpout category "${cat}" (song ${s.songId})`)
    const mix = debut.get(s.songId)
    // RISE songs come from the Steam game: the arcade keeps them in a channel of their own, not in the PHOENIX 2 zone
    const series = CHANNEL_BY_CATEGORY[cat] === 'RISE' ? 'RISE' : SERIES_BY_MIX[mix]
    if (!series) throw new Error(`No series for debut mix "${mix}" (song ${s.songId} ${s.title}) — add it to SERIES_BY_MIX`)
    const cut = CUT_BY_NAME[s.cut]
    if (!cut) throw new Error(`Unknown cut "${s.cut}" (song ${s.songId})`)
    songs.set(s.songId, {
      id: s.songId,
      title: s.title,
      names: [s.title, ...rows.map((t) => t.title)],
      titleKo: ko && fold(ko) !== fold(s.title) ? ko : null,
      artist: artists.get(s.songId)?.join(' & ') ?? '',
      cut,
      channel: cat === undefined ? null : CHANNEL_BY_CATEGORY[cat],
      series,
      bpm: bpm.get(s.songId) ?? null,
      card: card.get(s.songId) ?? null,
      // the patch it arrived in, when that is after the app's previous data (a revived song counts)
      newIn: newIn.get(s.songId) ?? null,
    })
  }
  return songs
}
