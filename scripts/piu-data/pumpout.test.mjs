import { beforeAll, describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { cardImage, readPumpout } from './pumpout.mjs'

// The subset of pumpout's schema that readPumpout reads.
const DDL = `
CREATE TABLE mix (mixId INT, internalTitle TEXT, sortOrder INT);
CREATE TABLE version (versionId INT, mixId INT, internalTitle TEXT, sortOrder INT);
CREATE TABLE _derived_versionAncestor (versionId INT, ancestorId INT, ancestorSortOrder INT);
CREATE TABLE operation (operationId INT, internalTitle TEXT);
CREATE TABLE cut (cutId INT, internalTitle TEXT);
CREATE TABLE song (songId INT, cutId INT, internalTitle TEXT);
CREATE TABLE language (languageId INT, code TEXT);
CREATE TABLE songTitle (songTitleId INT, songId INT, languageId INT, title TEXT);
CREATE TABLE songVersion (songId INT, versionId INT, operationId INT);
CREATE TABLE chart (chartId INT, songId INT);
CREATE TABLE chartVersion (chartId INT, versionId INT, operationId INT);
CREATE TABLE mode (modeId INT, internalAbbreviation TEXT);
CREATE TABLE difficulty (difficultyId INT, value INT);
CREATE TABLE chartRating (chartRatingId INT, chartId INT, modeId INT, difficultyId INT);
CREATE TABLE chartRatingVersion (chartRatingId INT, chartId INT, versionId INT);
CREATE TABLE label (labelId INT, internalTitle TEXT);
CREATE TABLE chartLabel (chartLabelId INT, chartId INT, labelId INT);
CREATE TABLE chartLabelVersion (chartLabelId INT, versionId INT, operationId INT);
CREATE TABLE stepmaker (stepmakerId INT, internalTitle TEXT);
CREATE TABLE chartStepmaker (chartId INT, stepmakerId INT, sortOrder INT);
CREATE TABLE artist (artistId INT, internalTitle TEXT);
CREATE TABLE songArtist (songId INT, artistId INT, sortOrder INT);
CREATE TABLE songBpm (songBpmId INT, songId INT, bpmMin REAL, bpmMax REAL);
CREATE TABLE songBpmVersion (songBpmId INT, songId INT, versionId INT);
CREATE TABLE category (categoryId INT, internalTitle TEXT);
CREATE TABLE songCategory (songCategoryId INT, songId INT, categoryId INT);
CREATE TABLE songCategoryVersion (songCategoryId INT, songId INT, versionId INT);
CREATE TABLE songCard (songCardId INT, songId INT, path TEXT, sortOrder INT);
CREATE TABLE songCardVersion (songCardId INT, versionId INT, operationId INT);
`

// Versions: 1 = XX, 2 = PHOENIX, 3 = PHOENIX 2. Operations: 1 INSERT, 2 DELETE.
const DATA = `
INSERT INTO mix VALUES (34,'XX',550),(35,'Phoenix',560),(36,'Phoenix 2',570);
INSERT INTO version VALUES (1,34,'v2.08.0',10),(2,35,'v2.12.0',20),(3,36,'v1.00.0',30);
INSERT INTO _derived_versionAncestor VALUES (1,1,10),(2,1,10),(2,2,20),(3,1,10),(3,2,20),(3,3,30);
INSERT INTO cut VALUES (1,'Short Cut'),(2,'Arcade');
INSERT INTO song VALUES (10,2,'Bee'),(11,2,'Gone Song'),(12,2,'Seoul Song'),(13,2,'Crossed Song');
INSERT INTO language VALUES (22,'en'),(24,'kr');
INSERT INTO songTitle VALUES (1,10,22,'Bee'),(2,12,22,'Seoul Song'),(3,12,24,'서울 노래');
INSERT INTO songVersion VALUES (10,1,1),(11,1,1),(11,3,2),(12,3,1),(13,2,6);
INSERT INTO chart VALUES (100,10),(101,10),(102,10),(103,10),(104,11),(105,10),(106,12),(107,10),(108,13);
INSERT INTO chartVersion VALUES (100,1,1),(101,1,1),(102,1,1),(103,1,1),(104,1,1),(105,2,1),(106,3,1),(107,1,1),(107,3,2),(108,2,6);
INSERT INTO mode VALUES (1,'S'),(2,'D'),(5,'C'),(7,'HDB');
INSERT INTO difficulty VALUES (12,12),(18,18),(19,19),(20,20),(50,NULL);
INSERT INTO chartRating VALUES (1,100,1,18),(2,100,1,19),(3,101,2,20),(4,102,5,12),(5,103,1,12),(6,104,1,12),(7,105,2,50),(8,106,7,20),(9,107,1,12),(10,108,1,12);
INSERT INTO chartRatingVersion VALUES (1,100,1),(2,100,3),(3,101,1),(4,102,1),(5,103,1),(6,104,1),(7,105,2),(8,106,3),(9,107,1),(10,108,2);
INSERT INTO label VALUES (1,'UCS'),(40,'PREMIUM MODE EXCLUSIVE'),(41,'STEAM LINK EXCLUSIVE');
INSERT INTO chartLabel VALUES (1,100,40),(2,101,40),(3,103,1),(4,106,41);
INSERT INTO chartLabelVersion VALUES (1,1,1),(1,2,2),(2,3,1),(3,1,1),(4,3,1);
INSERT INTO stepmaker VALUES (1,'BanYa'),(2,'FEFEMZ');
INSERT INTO chartStepmaker VALUES (100,2,1),(100,1,0);
INSERT INTO artist VALUES (1,'BanYa'),(2,'Guest');
INSERT INTO songArtist VALUES (10,1,0),(12,2,1),(12,1,0);
INSERT INTO songBpm VALUES (1,10,140,140),(2,10,147,147),(3,12,90,180);
INSERT INTO category VALUES (2,'WORLD MUSIC'),(3,'ORIGINAL'),(4,'J-MUSIC');
INSERT INTO songCategory VALUES (1,10,3),(2,12,4);
INSERT INTO songCategoryVersion VALUES (1,10,1),(2,12,3);
INSERT INTO songCard VALUES (1,10,'/img/card/B28.png',1),(2,10,'/img/card/20.png',0),(3,12,'/img/card/Phoenix2_CALL_ME_BACK.png',0),(4,12,'/img/card/Phoenix_STAGER.png',1),(5,13,'/img/card/Gone.png',0);
INSERT INTO songCardVersion VALUES (1,1,1),(2,1,1),(3,2,1),(3,3,2),(4,2,1),(5,2,1),(5,3,2);
`

let SQL
let db
let read
const makeDb = (extra = '') => {
  const d = new SQL.Database()
  d.run(DDL)
  d.run(DATA + extra)
  return d
}
beforeAll(async () => {
  SQL = await initSqlJs()
  db = makeDb()
  read = readPumpout(db, { version: 3, prevVersion: 2 })
})

describe('readPumpout', () => {
  it('keeps live S, D and HDB charts only (no Co-Op, UCS, deleted charts or charts of deleted songs)', () => {
    expect(read.charts.map((c) => c.id).sort()).toEqual([100, 101, 105, 106, 108])
  })
  it('uses the latest rating and reports the previous version level only when it changed', () => {
    const c100 = read.charts.find((c) => c.id === 100)
    expect(c100).toMatchObject({ mode: 'S', level: 19, prevLevel: 18 })
    expect(read.charts.find((c) => c.id === 101)).toMatchObject({ level: 20, prevLevel: null })
  })
  it('keeps an unrated ("??") chart with a null level', () => {
    expect(read.charts.find((c) => c.id === 105)).toMatchObject({ mode: 'D', level: null })
  })
  it('reads only labels that are live in the version', () => {
    expect(read.charts.find((c) => c.id === 100).premium).toBe(false) // removed at v2
    expect(read.charts.find((c) => c.id === 101).premium).toBe(true)
    expect(read.charts.find((c) => c.id === 106)).toMatchObject({ mode: 'HDB', steamLink: true })
  })
  it('joins step artists in their sort order', () => {
    expect(read.charts.find((c) => c.id === 100).stepArtist).toBe('BanYa & FEFEMZ')
  })
  it('describes each song: names, Korean title, artists, cut, channel, series, bpm', () => {
    expect(read.songs.get(10)).toMatchObject({
      title: 'Bee', titleKo: null, artist: 'BanYa', cut: 'ARCADE', channel: 'ORIGINAL', series: 'XX', bpm: [147, 147],
    })
    expect(read.songs.get(12)).toMatchObject({
      titleKo: '서울 노래', artist: 'BanYa & Guest', channel: 'WORLD MUSIC', series: 'PHOENIX 2', bpm: [90, 180],
    })
    expect(read.songs.get(12).names).toEqual(['Seoul Song', 'Seoul Song', '서울 노래'])
    expect(read.songs.has(11)).toBe(false)
  })
  it('dates a song that only ever arrived by CROSS from its first appearance', () => {
    expect(read.songs.get(13).series).toBe('PHOENIX')
  })
})

describe('new songs', () => {
  it('names the patch a song arrived in when it was not live in the version before', () => {
    expect(read.songs.get(12).newIn).toBe('1.00.0')
    expect(read.songs.get(10).newIn).toBeNull()
    expect(read.songs.get(13).newIn).toBeNull()
  })
  it('takes the nearest ancestor as the version before', () => {
    const v2 = readPumpout(db, { version: 2, prevVersion: 1 })
    expect(v2.songs.get(13).newIn).toBe('2.12.0')
    expect(v2.songs.get(10).newIn).toBeNull()
  })
  it('counts from newSince when an update skips a patch, keeping each song on its own patch', () => {
    const skipped = readPumpout(db, { version: 3, prevVersion: 2, newSince: 1 })
    expect(skipped.songs.get(13).newIn).toBe('2.12.0') // arrived in the skipped patch
    expect(skipped.songs.get(12).newIn).toBe('1.00.0')
    expect(skipped.songs.get(10).newIn).toBeNull()
  })
  it('refuses a newSince that is not an earlier version of the same line', () => {
    expect(() => readPumpout(db, { version: 2, prevVersion: 1, newSince: 3 })).toThrow(/newSince 3/)
    expect(() => readPumpout(db, { version: 3, prevVersion: 2, newSince: 3 })).toThrow(/newSince 3/)
  })
  it('marks nothing new in a version with no ancestor', () => {
    const v1 = readPumpout(db, { version: 1, prevVersion: 1 })
    expect(v1.songs.size).toBeGreaterThan(0)
    expect([...v1.songs.values()].every((s) => s.newIn === null)).toBe(true)
  })
  it('marks a song revived in this version as new', () => {
    // song 14: inserted at v1, deleted at v2, revived (op 5) at v3; one live S12 chart
    const revived = readPumpout(
      makeDb(`
        INSERT INTO song VALUES (14,2,'Back Again');
        INSERT INTO songVersion VALUES (14,1,1),(14,2,2),(14,3,5);
        INSERT INTO chart VALUES (109,14);
        INSERT INTO chartVersion VALUES (109,1,1);
        INSERT INTO chartRating VALUES (11,109,1,12);
        INSERT INTO chartRatingVersion VALUES (11,109,1);
      `),
      { version: 3, prevVersion: 2 },
    )
    expect(revived.songs.get(14).newIn).toBe('1.00.0')
  })
})

// pumpout backfilled its history in Dec 2026: PRO and PRO 2, old BPMs, old card art.
describe('history rows of older versions', () => {
  const at3 = (extra) => readPumpout(makeDb(extra), { version: 3, prevVersion: 2 })
  it('files a song that debuted in PRO or PRO 2 under FIESTA, like the arcade does', () => {
    const r = at3(`
      INSERT INTO mix VALUES (37,'PRO',255),(38,'PRO 2',320);
      INSERT INTO version VALUES (4,37,'Initial',2),(5,38,'r6',4);
      INSERT INTO songVersion VALUES (10,4,1),(13,5,1);
    `)
    expect(r.songs.get(10).series).toBe('FIESTA~FIESTA 2')
    expect(r.songs.get(13).series).toBe('FIESTA~FIESTA 2')
  })
  it('takes the BPM of the latest version up to this one, not the last row in the file', () => {
    const r = at3(`
      INSERT INTO songBpm VALUES (4,12,68,180);
      INSERT INTO songBpmVersion VALUES (3,12,3),(4,12,1);
    `)
    expect(r.songs.get(12).bpm).toEqual([90, 180])
  })
  it('ignores a BPM that belongs to another line of versions', () => {
    const r = at3(`
      INSERT INTO version VALUES (4,34,'side line',5);
      INSERT INTO songBpm VALUES (4,12,208,208);
      INSERT INTO songBpmVersion VALUES (3,12,1),(4,12,4);
    `)
    expect(r.songs.get(12).bpm).toEqual([90, 180])
  })
  it('falls back to the last BPM row for a song with no dated one', () => {
    expect(read.songs.get(10).bpm).toEqual([147, 147])
  })
  it('does not trip over the card of a song this version does not have', () => {
    const r = at3(`
      INSERT INTO songCard VALUES (6,11,'/img/card/misc/gone-song.png',0);
      INSERT INTO songCardVersion VALUES (6,1,1);
    `)
    expect(r.songs.has(11)).toBe(false)
    expect(r.songs.get(10).card).toEqual({ host: 0, file: '20.png' })
  })
})

describe('RISE songs', () => {
  it('get their own series, not the PHOENIX 2 one', () => {
    const r = readPumpout(
      makeDb(`
        INSERT INTO category VALUES (6,'RISE');
        INSERT INTO songCategory VALUES (3,12,6);
        INSERT INTO songCategoryVersion VALUES (3,12,3);
        DELETE FROM songCategoryVersion WHERE songCategoryId = 2;
      `),
      { version: 3, prevVersion: 2 },
    )
    expect(r.songs.get(12)).toMatchObject({ channel: 'RISE', series: 'RISE' })
    expect(r.songs.get(10).series).toBe('XX')
  })
})

describe('song cards', () => {
  it('picks the lowest-sortOrder live card per song', () => {
    expect(read.songs.get(10).card).toEqual({ host: 0, file: '20.png' })
    expect(read.songs.get(12).card).toEqual({ host: 1, file: 'Phoenix_STAGER.png' })
  })
  it('leaves a song without a live card at null', () => expect(read.songs.get(13).card).toBeNull())
})

describe('cardImage', () => {
  it.each([
    ['/img/card/20.png', 0, '20.png'],
    ['/img/card/Phoenix_STAGER.png', 1, 'Phoenix_STAGER.png'],
    ['/img/card/Phoenix2_CALL_ME_BACK.png', 1, 'Phoenix2_CALL_ME_BACK.png'],
  ])('%s', (path, host, file) => expect(cardImage(path)).toEqual({ host, file }))
  it('throws on any other shape', () => {
    expect(() => cardImage('/img/big/20.png')).toThrow(/card path/)
    expect(() => cardImage('20.png')).toThrow(/card path/)
  })
})
