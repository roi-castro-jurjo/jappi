import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { ROMS_DIR } from './paths.ts'

export const LIBRARY_FILE = path.join(ROMS_DIR, 'jappi-library.json')

const MAX_ENTRIES = 5_000

const TagSchema = z.object({
  id: z.string().max(100),
  code: z.string().max(8),
  name: z.string().max(100),
  description: z.string().max(1_000),
  color: z.string().max(20).optional(),
  createdAt: z.number(),
})

export const LibraryDataSchema = z.object({
  version: z.literal(1),
  updatedAt: z.number(),
  nicknames: z.record(z.string().max(300), z.string().max(200)),
  playedAt: z.record(z.string().max(300), z.number()),
  playtime: z.record(z.string().max(300), z.number().nonnegative()).default({}),
  catalog: z.object({
    tags: z.array(TagSchema).max(MAX_ENTRIES),
    roms: z.record(
      z.string().max(300),
      z.object({
        tagIds: z.array(z.string().max(100)).max(MAX_ENTRIES),
        description: z.string().max(5_000),
        favorite: z.boolean().optional(),
      }),
    ),
  }),
})

export type LibraryData = z.infer<typeof LibraryDataSchema>

export async function readLibraryData(): Promise<LibraryData | null> {
  const text = await readFile(LIBRARY_FILE, 'utf8').catch(() => null)
  if (text === null) return null
  const parsed = LibraryDataSchema.safeParse(JSON.parse(text))
  return parsed.success ? parsed.data : null
}

export async function writeLibraryData(data: LibraryData) {
  await mkdir(ROMS_DIR, { recursive: true })
  const temporary = `${LIBRARY_FILE}.tmp`
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`)
  await rename(temporary, LIBRARY_FILE)
}
