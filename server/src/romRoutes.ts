import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream as WebReadableStream } from 'node:stream/web'
import { fileURLToPath } from 'node:url'
import { Hono } from 'hono'

export const ROMS_DIR = process.env.JAPPI_ROMS_DIR ?? fileURLToPath(new URL('../../roms', import.meta.url))

const ROM_NAME_PATTERN = /^[^\\/:*?"<>|]+\.nds$/i
const UPLOAD_SUFFIX = '.uploading'

interface RomFile {
  name: string
  size: number
  modifiedAt: number
}

function romPath(name: string): string | null {
  if (!ROM_NAME_PATTERN.test(name) || name.startsWith('.') || path.basename(name) !== name) return null
  return path.join(ROMS_DIR, name)
}

async function describeRom(name: string): Promise<RomFile> {
  const info = await stat(path.join(ROMS_DIR, name))
  return { name, size: info.size, modifiedAt: info.mtimeMs }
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

romRoutes.get('/:name', async (c) => {
  const file = romPath(c.req.param('name'))
  if (!file || !(await exists(file))) return c.json({ error: 'No existe esa ROM' }, 404)
  const { size } = await stat(file)
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream
  return c.body(body, 200, { 'Content-Type': 'application/octet-stream', 'Content-Length': String(size) })
})

romRoutes.put('/:name', async (c) => {
  const name = c.req.param('name')
  const file = romPath(name)
  if (!file) return c.json({ error: 'El archivo debe ser una ROM .nds' }, 400)
  if (await exists(file)) return c.json({ error: 'Ya hay una ROM con ese nombre' }, 409)
  const body = c.req.raw.body
  if (!body) return c.json({ error: 'Falta el archivo' }, 400)

  await mkdir(ROMS_DIR, { recursive: true })
  const temporary = `${file}${UPLOAD_SUFFIX}`
  try {
    await pipeline(Readable.fromWeb(body as WebReadableStream), createWriteStream(temporary))
    await rename(temporary, file)
  } catch (error) {
    await rm(temporary, { force: true })
    throw error
  }
  return c.json(await describeRom(name), 201)
})
