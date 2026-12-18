import { open } from 'node:fs/promises'
import { deflateSync } from 'node:zlib'

export const BANNER_LANGUAGES = ['ja', 'en', 'fr', 'de', 'it', 'es', 'zh', 'ko'] as const

export type BannerLanguage = (typeof BANNER_LANGUAGES)[number]

export interface NdsBanner {
  titles: Partial<Record<BannerLanguage, string>>
  icon: Buffer
}

const HEADER_SIZE = 0x200
const BANNER_OFFSET_FIELD = 0x68
const ICON_BITMAP = 0x20
const ICON_PALETTE = 0x220
const TITLES = 0x240
const TITLE_SIZE = 0x100
const ICON_SIDE = 32
const TILE_SIDE = 8
const TILES_PER_ROW = ICON_SIDE / TILE_SIDE
const BYTES_PER_TILE = (TILE_SIDE * TILE_SIDE) / 2
const PALETTE_COLORS = 16

const TITLE_COUNT_BY_VERSION: Record<number, number> = { 1: 6, 2: 7, 3: 8, 0x103: 8 }

async function readAt(file: string, position: number, length: number): Promise<Buffer> {
  const handle = await open(file, 'r')
  try {
    const buffer = Buffer.alloc(length)
    const { bytesRead } = await handle.read(buffer, 0, length, position)
    return buffer.subarray(0, bytesRead)
  } finally {
    await handle.close()
  }
}

function decodeTitle(bytes: Buffer): string {
  return bytes.toString('utf16le').replace(/\0.*$/s, '').trim()
}

function paletteColor(banner: Buffer, index: number): [number, number, number] {
  const color = banner.readUInt16LE(ICON_PALETTE + index * 2)
  const scale = (channel: number) => Math.round((channel * 255) / 31)
  return [scale(color & 0x1f), scale((color >> 5) & 0x1f), scale((color >> 10) & 0x1f)]
}

function iconPixels(banner: Buffer): Buffer {
  const palette = Array.from({ length: PALETTE_COLORS }, (_, index) => paletteColor(banner, index))
  const pixels = Buffer.alloc(ICON_SIDE * ICON_SIDE * 4)
  for (let tile = 0; tile < TILES_PER_ROW * TILES_PER_ROW; tile++) {
    for (let pixel = 0; pixel < TILE_SIDE * TILE_SIDE; pixel++) {
      const byte = banner[ICON_BITMAP + tile * BYTES_PER_TILE + (pixel >> 1)]
      const index = pixel % 2 === 0 ? byte & 0x0f : byte >> 4
      const x = (tile % TILES_PER_ROW) * TILE_SIDE + (pixel % TILE_SIDE)
      const y = Math.floor(tile / TILES_PER_ROW) * TILE_SIDE + Math.floor(pixel / TILE_SIDE)
      const offset = (y * ICON_SIDE + x) * 4
      if (index === 0) continue
      pixels.set([...palette[index], 255], offset)
    }
  }
  return pixels
}

function crc32(bytes: Buffer): number {
  let crc = ~0
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return ~crc >>> 0
}

function pngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const typed = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(typed))
  return Buffer.concat([length, typed, crc])
}

function encodePng(rgba: Buffer, side: number): Buffer {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(side, 0)
  header.writeUInt32BE(side, 4)
  header.set([8, 6, 0, 0, 0], 8)
  const rows = Array.from({ length: side }, (_, y) =>
    Buffer.concat([Buffer.from([0]), rgba.subarray(y * side * 4, (y + 1) * side * 4)]),
  )
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(Buffer.concat(rows))),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

export async function readNdsBanner(file: string): Promise<NdsBanner | null> {
  const header = await readAt(file, 0, HEADER_SIZE)
  if (header.length < HEADER_SIZE) return null
  const bannerOffset = header.readUInt32LE(BANNER_OFFSET_FIELD)
  if (bannerOffset === 0) return null

  const banner = await readAt(file, bannerOffset, TITLES + TITLE_SIZE * BANNER_LANGUAGES.length)
  if (banner.length < TITLES + TITLE_SIZE * 6) return null
  const titleCount = TITLE_COUNT_BY_VERSION[banner.readUInt16LE(0)]
  if (!titleCount) return null

  const titles: NdsBanner['titles'] = {}
  BANNER_LANGUAGES.slice(0, titleCount).forEach((language, index) => {
    const start = TITLES + index * TITLE_SIZE
    const title = decodeTitle(banner.subarray(start, start + TITLE_SIZE))
    if (title) titles[language] = title
  })
  return { titles, icon: encodePng(iconPixels(banner), ICON_SIDE) }
}
