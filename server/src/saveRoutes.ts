import { createHash } from 'node:crypto'
import { copyFile, mkdir, readdir, readFile, rename, rm, stat, utimes, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Hono } from 'hono'
import { ROMS_DIR } from './paths.ts'

export const SAVES_DIR = path.join(ROMS_DIR, 'saves')

const SEGMENT_PATTERN = /^[^\\/:*?"<>|]+$/
const SAVE_EXTENSIONS = /\.(sav|state|json)$/i
const HASHED_EXTENSION = /\.sav$/i
const MAX_DEPTH = 2
const BACKUP_SUFFIX = '.bak'

interface DiskSave {
  path: string
  size: number
  modifiedAt: number
  hash: string | null
}

function savePath(relative: string | undefined): string | null {
  if (!relative) return null
  const segments = relative.split('/')
  if (segments.length > MAX_DEPTH) return null
  const valid = segments.every((segment) => SEGMENT_PATTERN.test(segment) && !segment.startsWith('.'))
  if (!valid || !SAVE_EXTENSIONS.test(relative)) return null
  return path.join(SAVES_DIR, ...segments)
}

async function hashFile(file: string): Promise<string> {
  return createHash('sha1')
    .update(await readFile(file))
    .digest('hex')
}

async function listSaves(): Promise<DiskSave[]> {
  await mkdir(SAVES_DIR, { recursive: true })
  const entries = await readdir(SAVES_DIR, { recursive: true, withFileTypes: true })
  const files = entries.filter((entry) => entry.isFile() && SAVE_EXTENSIONS.test(entry.name))
  return Promise.all(
    files.map(async (entry) => {
      const file = path.join(entry.parentPath, entry.name)
      const info = await stat(file)
      return {
        path: path.relative(SAVES_DIR, file).split(path.sep).join('/'),
        size: info.size,
        modifiedAt: info.mtimeMs,
        hash: HASHED_EXTENSION.test(entry.name) ? await hashFile(file) : null,
      }
    }),
  )
}

async function exists(file: string): Promise<boolean> {
  return stat(file).then(
    () => true,
    () => false,
  )
}

async function writeSave(file: string, contents: Uint8Array, modifiedAt: number) {
  await mkdir(path.dirname(file), { recursive: true })
  if (await exists(file)) await copyFile(file, `${file}${BACKUP_SUFFIX}`)
  const temporary = `${file}.tmp`
  await writeFile(temporary, contents)
  await rename(temporary, file)
  const time = new Date(modifiedAt)
  await utimes(file, time, time)
}

export const saveRoutes = new Hono()

saveRoutes.get('/', async (c) => c.json({ directory: SAVES_DIR, files: await listSaves() }))

saveRoutes.get('/file', async (c) => {
  const file = savePath(c.req.query('path'))
  if (!file || !(await exists(file))) return c.json({ error: 'save-not-found' }, 404)
  return c.body(new Uint8Array(await readFile(file)), 200, { 'Content-Type': 'application/octet-stream' })
})

saveRoutes.put('/file', async (c) => {
  const file = savePath(c.req.query('path'))
  const modifiedAt = Number(c.req.query('modifiedAt'))
  if (!file || !Number.isFinite(modifiedAt) || modifiedAt <= 0) return c.json({ error: 'invalid-save' }, 400)
  await writeSave(file, new Uint8Array(await c.req.arrayBuffer()), modifiedAt)
  return c.body(null, 204)
})

saveRoutes.delete('/file', async (c) => {
  const file = savePath(c.req.query('path'))
  if (!file) return c.json({ error: 'invalid-save' }, 400)
  await rm(file, { force: true })
  return c.body(null, 204)
})
