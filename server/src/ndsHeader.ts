import { open } from 'node:fs/promises'

export type NdsUnit = 'ds' | 'dsiEnhanced' | 'dsi'

export interface NdsHeader {
  internalTitle: string
  gameCode: string
  makerCode: string
  unit: NdsUnit
  revision: number
}

const HEADER_SIZE = 0x20
const INTERNAL_TITLE = { start: 0x00, end: 0x0c }
const GAME_CODE = { start: 0x0c, end: 0x10 }
const MAKER_CODE = { start: 0x10, end: 0x12 }
const UNIT_CODE = 0x12
const REVISION = 0x1e
const GAME_CODE_PATTERN = /^[A-Z0-9]{4}$/
const MAKER_CODE_PATTERN = /^[A-Z0-9]{2}$/

const UNITS: Record<number, NdsUnit> = { 0: 'ds', 2: 'dsiEnhanced', 3: 'dsi' }

function ascii(header: Buffer, { start, end }: { start: number; end: number }): string {
  return header.subarray(start, end).toString('latin1').replace(/\0+$/, '').trim()
}

export async function readNdsHeader(file: string): Promise<NdsHeader | null> {
  const handle = await open(file, 'r')
  try {
    const header = Buffer.alloc(HEADER_SIZE)
    const { bytesRead } = await handle.read(header, 0, HEADER_SIZE, 0)
    if (bytesRead < HEADER_SIZE) return null
    const gameCode = ascii(header, GAME_CODE)
    const makerCode = ascii(header, MAKER_CODE)
    if (!GAME_CODE_PATTERN.test(gameCode) || !MAKER_CODE_PATTERN.test(makerCode)) return null
    return {
      internalTitle: ascii(header, INTERNAL_TITLE),
      gameCode,
      makerCode,
      unit: UNITS[header[UNIT_CODE]] ?? 'ds',
      revision: header[REVISION],
    }
  } finally {
    await handle.close()
  }
}
