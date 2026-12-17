import { spawn } from 'node:child_process'
import { createReadStream } from 'node:fs'
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'
import { Hono } from 'hono'

export const ROMS_DIR = process.env.JAPPI_ROMS_DIR ?? fileURLToPath(new URL('../../roms', import.meta.url))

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
}

function romPath(name: string): string | null {
  if (!ROM_NAME_PATTERN.test(name) || name.startsWith('.') || path.basename(name) !== name) return null
  return path.join(ROMS_DIR, name)
}

async function describeRom(name: string): Promise<RomFile> {
  const file = path.join(ROMS_DIR, name)
  const info = await stat(file)
  return { name, path: file, size: info.size, modifiedAt: info.mtimeMs }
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
  if (!command) return c.json({ error: 'No sé abrir carpetas en este sistema' }, 501)
  await mkdir(ROMS_DIR, { recursive: true })
  spawn(command, [ROMS_DIR], { detached: true, stdio: 'ignore' }).unref()
  return c.body(null, 204)
})

romRoutes.get('/:name', async (c) => {
  const file = romPath(c.req.param('name'))
  if (!file || !(await exists(file))) return c.json({ error: 'No existe esa ROM' }, 404)
  const { size } = await stat(file)
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream
  return c.body(body, 200, { 'Content-Type': 'application/octet-stream', 'Content-Length': String(size) })
})
