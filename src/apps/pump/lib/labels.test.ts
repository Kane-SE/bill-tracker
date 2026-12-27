import { describe, expect, it } from 'vitest'
import type { Chart } from '@/apps/pump/data/types'
import { chartFacts, chartLine2, chartNeeds, countLabel, levelLabel, modesLabel, newInLabel, nextSort, songInitials, sortAriaLabel, sortLabel, titleName } from './labels'

const chart = {
  song: { title: 'Gargoyle', artist: 'SHK', type: 'FULLSONG', channel: 'ORIGINAL', series: 'XX', bpm: [150, 150], search: '' },
  stepArtist: 'FEFEMZ',
} as unknown as Chart

describe('labels', () => {
  it('formats levels and modes', () => {
    expect(levelLabel([19, 19])).toBe('Lv 19')
    expect(levelLabel([18, 20])).toBe('Lv 18–20')
    expect(modesLabel(['S', 'HDB'])).toBe('S or HD')
  })
  it('writes line 2 with the song type only when it is not Arcade', () => {
    expect(chartLine2(chart)).toBe('SHK · Full Song · XX')
    expect(chartLine2({ ...chart, song: { ...chart.song, type: 'ARCADE' } })).toBe('SHK · XX')
  })
  it('leaves RISE out of line 2, because the pill beside the title says it', () => {
    expect(chartLine2({ ...chart, song: { ...chart.song, type: 'ARCADE', series: 'RISE' } })).toBe('SHK')
  })
  it('writes the chart facts, with a BPM range when it varies', () => {
    // The step artist gets its own line in the sheet: a step maker called "BPM" read as a tempo here.
    expect(chartFacts(chart)).toBe('Full Song · ORIGINAL · XX · 150 BPM')
    expect(chartFacts({ ...chart, song: { ...chart.song, bpm: [90, 180] } })).toBe('Full Song · ORIGINAL · XX · 90–180 BPM')
  })
  it('names RISE once when it is both the channel and the version', () => {
    const song = { ...chart.song, type: 'ARCADE' as const, channel: 'RISE', series: 'RISE' as const }
    expect(chartFacts({ ...chart, song })).toBe('Arcade · RISE · 150 BPM')
  })
  it('says what a chart needs before you can play it', () => {
    expect(chartNeeds({ ...chart, premium: false, steamLink: false })).toBe('')
    expect(chartNeeds({ ...chart, premium: true, steamLink: false })).toBe('Premium mode only')
    expect(chartNeeds({ ...chart, premium: false, steamLink: true })).toBe('Needs RISE on Steam, linked to your AM-PASS')
    expect(chartNeeds({ ...chart, premium: true, steamLink: true })).toBe('Premium mode only · Needs RISE on Steam, linked to your AM-PASS')
  })
  it('names a title', () => {
    expect(titleName({ track: 'TWIST D', lv: 7 })).toBe('TWIST D Lv.7')
  })
  it('counts in singular and plural', () => {
    expect(countLabel(1, 'chart')).toBe('1 chart')
    expect(countLabel(0, 'chart')).toBe('0 charts')
    expect(countLabel(4448, 'chart')).toBe('4,448 charts')
  })
})

describe('songInitials', () => {
  it.each([
    ['Iolite Sky', 'IS'],
    ['STAGER', 'S'],
    ['Come to Me', 'CT'],
    ['%X (Percent X)', 'XP'],
    ['8 6', '86'],
    ['!!!', '!'],
  ])('songInitials(%s)', (title, want) => expect(songInitials(title)).toBe(want))
})

describe('sort labels', () => {
  it('cycles most, least, az', () => {
    expect(nextSort('most')).toBe('least')
    expect(nextSort('least')).toBe('az')
    expect(nextSort('az')).toBe('most')
  })
  it('names the skill', () => {
    expect(sortLabel('most', 'run')).toBe('Most run')
    expect(sortLabel('least', 'twist')).toBe('Least twist')
    expect(sortLabel('az', 'run')).toBe('A–Z')
    expect(sortAriaLabel('most', 'run')).toBe('Order: most run first. Tap for least first')
    expect(sortAriaLabel('least', 'twist')).toBe('Order: least twist first. Tap for A to Z')
    expect(sortAriaLabel('az', 'run')).toBe('Order: A to Z. Tap for most run first')
  })
})

describe('newInLabel', () => {
  it('names the patch a new song arrived in', () => {
    expect(newInLabel('1.02.0')).toBe('New in v1.02.0')
  })
})
