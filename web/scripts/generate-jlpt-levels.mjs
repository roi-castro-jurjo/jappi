import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const SOURCE_URL = 'https://cdn.jsdelivr.net/gh/davidluzgouveia/kanji-data@master/kanji.json'
const OUTPUT_PATH = fileURLToPath(new URL('../src/kanji/jlptLevels.json', import.meta.url))
const LEVELS = [5, 4, 3, 2, 1]
const JOYO_GRADES = [1, 2, 3, 4, 5, 6, 8]

const response = await fetch(SOURCE_URL)
if (!response.ok) throw new Error(`No se pudo descargar ${SOURCE_URL}: ${response.status}`)
const kanjiData = await response.json()

const kanjiByLevel = Object.fromEntries([...LEVELS.map((level) => [`N${level}`, '']), ['joyo', '']])
for (const [character, { jlpt_new: level, grade }] of Object.entries(kanjiData)) {
  if (LEVELS.includes(level)) kanjiByLevel[`N${level}`] += character
  if (JOYO_GRADES.includes(grade)) kanjiByLevel.joyo += character
}

await writeFile(OUTPUT_PATH, `${JSON.stringify(kanjiByLevel, null, 2)}\n`)
console.log(Object.entries(kanjiByLevel).map(([level, kanji]) => `${level}: ${kanji.length}`).join(', '))
