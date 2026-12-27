import type { Chart, ComputedSkill, Mode, SkillId } from '@/apps/pump/data/types'
import type { SortDir } from '@/apps/pump/lib/filters'

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })
const MODE_ORDER: Record<Mode, number> = { S: 0, D: 1, HDB: 2 }

/** List order: level, then title, then S before D before HD. Sort once; filtering keeps the order. */
export function sortCharts(charts: readonly Chart[]): Chart[] {
  return [...charts].sort(
    (a, b) =>
      a.level - b.level ||
      collator.compare(a.song.title, b.song.title) ||
      MODE_ORDER[a.mode] - MODE_ORDER[b.mode] ||
      a.id - b.id,
  )
}

/** Each level's charts by `skill` coverage (most or least first); no-% charts last; ties keep input order. 'az' returns the input. */
export function rankCharts(sorted: readonly Chart[], skill: ComputedSkill, dir: SortDir): readonly Chart[] {
  if (dir === 'az') return sorted
  const sign = dir === 'most' ? -1 : 1
  return [...sorted].sort((a, b) => {
    const pa = a.coverage?.[skill]
    const pb = b.coverage?.[skill]
    return a.level - b.level || Number(pa === undefined) - Number(pb === undefined) || (pa === undefined || pb === undefined ? 0 : sign * (pa - pb))
  })
}

export type ListRow =
  | { kind: 'header'; key: string; level: number; count: number }
  | { kind: 'chart'; key: string; chart: Chart }

/** Sorted charts → rows with a "Lv 19 · 51" header before each level. */
export function toRows(sorted: readonly Chart[]): ListRow[] {
  const rows: ListRow[] = []
  let header: Extract<ListRow, { kind: 'header' }> | null = null
  for (const c of sorted) {
    if (!header || header.level !== c.level) {
      header = { kind: 'header', key: `lv-${c.level}`, level: c.level, count: 0 }
      rows.push(header)
    }
    header.count++
    rows.push({ kind: 'chart', key: `c-${c.id}`, chart: c })
  }
  return rows
}

/** A grid-view row: a level header, or up to two charts side by side. */
export type GridRow = Extract<ListRow, { kind: 'header' }> | { kind: 'pair'; key: string; charts: Chart[] }

/** List rows → grid rows: charts two per row; a pair never crosses a header. Pair key = first chart's row key. */
export function toGridRows(rows: readonly ListRow[]): GridRow[] {
  const out: GridRow[] = []
  for (const r of rows) {
    const last = out[out.length - 1]
    if (r.kind === 'header') out.push(r)
    else if (last?.kind === 'pair' && last.charts.length < 2) last.charts.push(r.chart)
    else out.push({ kind: 'pair', key: r.key, charts: [r.chart] })
  }
  return out
}

/** Index of the row (list or grid shape) holding the chart, or -1. */
export function rowIndexOf(rows: readonly (ListRow | GridRow)[], chartId: number): number {
  return rows.findIndex((r) =>
    r.kind === 'chart' ? r.chart.id === chartId : r.kind === 'pair' && r.charts.some((c) => c.id === chartId),
  )
}

/**
 * The level header to pin: the last header whose top has reached `line` (where
 * it sticks), else the first header. `startOf(i)` is row i's top, in the same
 * coordinates as `line`. 0 when there are no headers.
 */
export function activeHeader(rows: readonly { kind: string }[], startOf: (i: number) => number, line: number): number {
  let active = -1
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].kind !== 'header') continue
    if (active === -1 || startOf(i) <= line) active = i
    else break
  }
  return Math.max(active, 0)
}

/** Up to `max` skill tags for a row: selected skills first, then gimmick, then by coverage. */
export function rowSkills(chart: Chart, selected: readonly SkillId[], max = 2): SkillId[] {
  const strength = (s: SkillId) => (s === 'gimmick' ? 101 : (chart.coverage?.[s] ?? 0))
  return [...chart.skills]
    .sort((a, b) => Number(selected.includes(b)) - Number(selected.includes(a)) || strength(b) - strength(a))
    .slice(0, max)
}

/** Every chart of `chart`'s song: Singles, then Doubles, then (when shown) Half-Doubles, each by level. */
export function songCharts(charts: readonly Chart[], chart: Chart, halfDouble: boolean): Chart[] {
  return charts
    .filter((c) => c.song === chart.song && (halfDouble || c.mode !== 'HDB'))
    .sort((a, b) => MODE_ORDER[a.mode] - MODE_ORDER[b.mode] || a.level - b.level || a.id - b.id)
}
