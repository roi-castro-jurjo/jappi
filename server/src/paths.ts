import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DATA_DIR = process.env.JAPPI_DATA_DIR

function besideServer(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, new URL('..', import.meta.url)))
}

export const SETTINGS_FILE = DATA_DIR ? path.join(DATA_DIR, 'settings.env') : besideServer('.env')

export const CAPTURES_DIR = DATA_DIR ? path.join(DATA_DIR, 'captures') : besideServer('captures')

export const ROMS_DIR = process.env.JAPPI_ROMS_DIR ?? besideServer('../roms')

export const DICTIONARY_FILE = process.env.JAPPI_DICTIONARY_FILE ?? besideServer('dictionary/dictionary.jsonl.gz')
