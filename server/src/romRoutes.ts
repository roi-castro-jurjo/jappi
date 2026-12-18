import { spawn } from 'node:child_process'
import { createReadStream } from 'node:fs'
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { Hono } from 'hono'
import { LIBRARY_FILE, LibraryDataSchema, readLibraryData, writeLibraryData } from './libraryData.ts'
import { ROMS_DIR } from './paths.ts'
import { readNdsBanner, type NdsBanner } from './ndsBanner.ts'
import { readNdsHeader, type NdsHeader } from './ndsHeader.ts'

const ROM_NAME_PATTERN = /^[^\\/:*?"<>|]+\.(nds|zip|7z)$/i

const FILE_MANAGER: Partial<Record<NodeJS.Platform, string>> = {
  win32: 'explorer',
  darwin: 'open',
  linux: 'xdg-open',
}

interface RomFile {
  name: string
  path: string
  size: number
  modifiedAt: number
  banner: { titles: NdsBanner['titles'] } | null
  header: NdsHeader | null
}

const NDS_EXTENSION = /\.nds$/i
const ICON_CACHE_SECONDS = 60 * 60 * 24 * 365

interface RomMetadata {
  banner: NdsBanner | null
  header: NdsHeader | null
}

const NO_METADATA: RomMetadata = { banner: null, header: null }

const metadataCache = new Map<string, { modifiedAt: number; metadata: RomMetadata }>()

async function metadataOf(file: string, modifiedAt: number): Promise<RomMetadata> {
  if (!NDS_EXTENSION.test(file)) return NO_METADATA
  const cached = metadataCache.get(file)
  if (cached?.modifiedAt === modifiedAt) return cached.metadata
  const [banner, header] = await Promise.all([
    readNdsBanner(file).catch(() => null),
    readNdsHeader(file).catch(() => null),
  ])
  const metadata = { banner, header }
  metadataCache.set(file, { modifiedAt, metadata })
  return metadata
}

function romPath(name: string): string | null {
  if (!ROM_NAME_PATTERN.test(name) || name.startsWith('.') || path.basename(name) !== name) return null
  return path.join(ROMS_DIR, name)
}

async function describeRom(name: string): Promise<RomFile> {
  const file = path.join(ROMS_DIR, name)
  const info = await stat(file)
  const { banner, header } = await metadataOf(file, info.mtimeMs)
  return {
    name,
    path: file,
    size: info.size,
    modifiedAt: info.mtimeMs,
    banner: banner && { titles: banner.titles },
    header,
  }
}

async function listRoms(): Promise<RomFile[]> {
  await mkdir(ROMS_DIR, { recursive: true })
  const names = (await readdir(ROMS_DIR)).filter((name) => romPath(name) !== null)
  const roms = await Promise.all(names.map(describeRom))
  return roms.sort((a, b) => a.name.localeCompare(b.name))
}

async function exists(file: string): Promise<boolean> {
  return stat(file).then(
    () => true,
    () => false,
  )
}

export const romRoutes = new Hono()

romRoutes.get('/', async (c) => c.json({ directory: ROMS_DIR, roms: await listRoms() }))

romRoutes.post('/open-folder', async (c) => {
  const command = FILE_MANAGER[process.platform]
  if (!command) return c.json({ error: 'cannot-open-folder' }, 501)
  await mkdir(ROMS_DIR, { recursive: true })
  spawn(command, [ROMS_DIR], { detached: true, stdio: 'ignore' }).unref()
  return c.body(null, 204)
})

romRoutes.get('/library', async (c) => {
  const data = await readLibraryData().catch(() => null)
  return c.json({ file: LIBRARY_FILE, data })
})

romRoutes.put('/library', async (c) => {
  const request = LibraryDataSchema.safeParse(await c.req.json().catch(() => null))
  if (!request.success) return c.json({ error: 'invalid-library-data' }, 400)
  await writeLibraryData(request.data)
  return c.json({ file: LIBRARY_FILE, data: request.data })
})

romRoutes.get('/:name/icon', async (c) => {
  const file = romPath(c.req.param('name'))
  if (!file || !(await exists(file))) return c.json({ error: 'rom-not-found' }, 404)
  const { banner } = await metadataOf(file, (await stat(file)).mtimeMs)
  if (!banner) return c.json({ error: 'rom-icon-not-found' }, 404)
  return c.body(new Uint8Array(banner.icon), 200, {
    'Content-Type': 'image/png',
    'Cache-Control': `max-age=${ICON_CACHE_SECONDS}, immutable`,
  })
})

romRoutes.get('/:name', async (c) => {
  const file = romPath(c.req.param('name'))
  if (!file || !(await exists(file))) return c.json({ error: 'rom-not-found' }, 404)
  const { size } = await stat(file)
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream
  return c.body(body, 200, { 'Content-Type': 'application/octet-stream', 'Content-Length': String(size) })
})
