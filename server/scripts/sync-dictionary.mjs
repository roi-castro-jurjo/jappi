import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'

const RELEASE = '3.6.2+20261215195728'
const RELEASE_URL = `https://github.com/scriptin/jmdict-simplified/releases/download/${encodeURIComponent(RELEASE)}`
const TARGET_DIR = path.resolve(import.meta.dirname, '..', 'dictionary')
const TARGET_FILE = path.join(TARGET_DIR, 'dictionary.jsonl.gz')
const VERSION_MARKER = path.join(TARGET_DIR, '.synced-version')
const FORMAT_VERSION = 2
const MARKER = `${RELEASE} ${FORMAT_VERSION}`

const TAR_BLOCK = 512
const TAR_SIZE_FIELD = { start: 124, end: 136 }
const TAR_TYPE_FIELD = 156
const TAR_NAME_FIELD = { start: 0, end: 100 }
const REGULAR_FILE_TYPES = new Set(['0', '\0'])

async function isUpToDate() {
  const marker = await readFile(VERSION_MARKER, 'utf8').catch(() => '')
  return marker === MARKER
}

function readTarJson(archive) {
  const tar = gunzipSync(archive)
  for (let offset = 0; offset + TAR_BLOCK <= tar.length;) {
    const header = tar.subarray(offset, offset + TAR_BLOCK)
    const name = header.subarray(TAR_NAME_FIELD.start, TAR_NAME_FIELD.end).toString('utf8').replace(/\0.*$/s, '')
    if (!name) break
    const size = parseInt(header.subarray(TAR_SIZE_FIELD.start, TAR_SIZE_FIELD.end).toString('ascii').trim(), 8)
    const type = String.fromCharCode(header[TAR_TYPE_FIELD])
    const contentStart = offset + TAR_BLOCK
    if (REGULAR_FILE_TYPES.has(type) && name.endsWith('.json')) {
      return JSON.parse(tar.subarray(contentStart, contentStart + size).toString('utf8'))
    }
    offset = contentStart + Math.ceil(size / TAR_BLOCK) * TAR_BLOCK
  }
  throw new Error('No JSON file found in the dictionary archive')
}

async function downloadJson(asset) {
  const response = await fetch(`${RELEASE_URL}/${encodeURIComponent(`${asset}-${RELEASE}.json.tgz`)}`)
  if (!response.ok) throw new Error(`Could not download ${asset}: ${response.status}`)
  return readTarJson(Buffer.from(await response.arrayBuffer()))
}

function compactSenses(senses) {
  return senses.map((sense) => ({ p: sense.partOfSpeech, g: sense.gloss.map((gloss) => gloss.text) }))
}

function compactWords(english, spanish) {
  const spanishById = new Map(spanish.words.map((word) => [word.id, compactSenses(word.sense)]))
  return english.words.map((word) => {
    const entry = {
      k: word.kanji.map((form) => form.text),
      r: word.kana.map((form) => form.text),
      c: word.kanji.some((form) => form.common) || word.kana.some((form) => form.common) ? 1 : 0,
      s: compactSenses(word.sense),
    }
    const spanishSenses = spanishById.get(word.id)
    return spanishSenses ? { ...entry, e: spanishSenses } : entry
  })
}

function readingsOf(group, type) {
  return group.readings.filter((reading) => reading.type === type).map((reading) => reading.value)
}

function meaningsOf(group, lang) {
  return group.meanings.filter((meaning) => meaning.lang === lang).map((meaning) => meaning.value)
}

function compactKanji(kanjidic) {
  return kanjidic.characters.map((character) => {
    const group = character.readingMeaning?.groups[0] ?? { readings: [], meanings: [] }
    return {
      c: character.literal,
      on: readingsOf(group, 'ja_on'),
      kun: readingsOf(group, 'ja_kun'),
      n: character.readingMeaning?.nanori ?? [],
      m: { en: meaningsOf(group, 'en'), es: meaningsOf(group, 'es') },
      g: character.misc.grade,
      s: character.misc.strokeCounts[0] ?? null,
      f: character.misc.frequency,
    }
  })
}

if (await isUpToDate()) process.exit(0)

const [english, spanish, kanjidic] = await Promise.all([
  downloadJson('jmdict-eng'),
  downloadJson('jmdict-spa'),
  downloadJson('kanjidic2-all'),
])
const words = compactWords(english, spanish)
const kanji = compactKanji(kanjidic)
const header = { version: RELEASE, partsOfSpeech: english.tags, kanjiCount: kanji.length }
const lines = [header, ...kanji, ...words].map((line) => JSON.stringify(line))
await mkdir(TARGET_DIR, { recursive: true })
const temporary = `${TARGET_FILE}.tmp`
await writeFile(temporary, gzipSync(lines.join('\n')))
await rename(temporary, TARGET_FILE)
await writeFile(VERSION_MARKER, MARKER)
console.log(`Dictionary ${RELEASE}: ${words.length} words, ${kanji.length} kanji`)
