import { messages } from '../i18n/store'

export const TAG_CODE_PATTERN = /^[A-Z0-9]{1,4}$/
export const TAG_CODE_MAX_LENGTH = 4
export const VISIBLE_TAGS = 3
export const TAG_COLORS = [
  '#e0483e',
  '#f08030',
  '#e2ad1f',
  '#45a64a',
  '#2a9d8f',
  '#3f7fd6',
  '#7b5cd6',
  '#d6589f',
  '#6b7280',
]

export interface RomTag {
  id: string
  code: string
  name: string
  description: string
  color?: string
  createdAt: number
}

export type TagFields = Pick<RomTag, 'code' | 'name' | 'description'> & { color: string }

export interface RomEntry {
  tagIds: string[]
  description: string
  favorite?: boolean
}

export interface RomCatalog {
  tags: RomTag[]
  roms: Record<string, RomEntry>
}

export type TagProblem = 'codeFormat' | 'codeTaken' | 'nameMissing'

const STORAGE_KEY = 'jappi.romCatalog'

const EMPTY_ENTRY: RomEntry = { tagIds: [], description: '' }

function starterCatalog(): RomCatalog {
  const { starterTag } = messages().library.tags
  return {
    tags: [{ id: crypto.randomUUID(), code: 'PKM', ...starterTag, color: TAG_COLORS[0], createdAt: Date.now() }],
    roms: {},
  }
}

export function loadRomCatalog(): RomCatalog {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as RomCatalog
  } catch {
    return { tags: [], roms: {} }
  }
  const catalog = starterCatalog()
  storeRomCatalog(catalog)
  return catalog
}

export function storeRomCatalog(catalog: RomCatalog) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog))
  } catch {
    return
  }
}

export function romEntry(catalog: RomCatalog, name: string): RomEntry {
  return catalog.roms[name] ?? EMPTY_ENTRY
}

export function romTags(catalog: RomCatalog, name: string): RomTag[] {
  const byId = new Map(catalog.tags.map((tag) => [tag.id, tag]))
  return romEntry(catalog, name).tagIds.flatMap((id) => byId.get(id) ?? [])
}

export function tagUsage(catalog: RomCatalog, tagId: string): number {
  return Object.values(catalog.roms).filter((entry) => entry.tagIds.includes(tagId)).length
}

export function normalizeTagCode(code: string): string {
  return code
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, TAG_CODE_MAX_LENGTH)
}

export function tagProblem(catalog: RomCatalog, fields: TagFields, editingId: string | null): TagProblem | null {
  if (!TAG_CODE_PATTERN.test(fields.code)) return 'codeFormat'
  if (catalog.tags.some((tag) => tag.code === fields.code && tag.id !== editingId)) return 'codeTaken'
  if (!fields.name.trim()) return 'nameMissing'
  return null
}

function withEntry(catalog: RomCatalog, name: string, changes: Partial<RomEntry>): RomCatalog {
  return { ...catalog, roms: { ...catalog.roms, [name]: { ...romEntry(catalog, name), ...changes } } }
}

export function createTag(catalog: RomCatalog, fields: TagFields): RomCatalog {
  const tag: RomTag = { id: crypto.randomUUID(), ...cleanFields(fields), createdAt: Date.now() }
  return { ...catalog, tags: [...catalog.tags, tag] }
}

export function updateTag(catalog: RomCatalog, id: string, fields: TagFields): RomCatalog {
  return { ...catalog, tags: catalog.tags.map((tag) => (tag.id === id ? { ...tag, ...cleanFields(fields) } : tag)) }
}

export function deleteTag(catalog: RomCatalog, id: string): RomCatalog {
  const roms = Object.fromEntries(
    Object.entries(catalog.roms).map(([name, entry]) => [
      name,
      { ...entry, tagIds: entry.tagIds.filter((tagId) => tagId !== id) },
    ]),
  )
  return { tags: catalog.tags.filter((tag) => tag.id !== id), roms }
}

export function toggleRomTag(catalog: RomCatalog, name: string, tagId: string): RomCatalog {
  const { tagIds } = romEntry(catalog, name)
  const next = tagIds.includes(tagId) ? tagIds.filter((id) => id !== tagId) : [...tagIds, tagId]
  return withEntry(catalog, name, { tagIds: next })
}

export function moveRomTag(catalog: RomCatalog, name: string, tagId: string, offset: -1 | 1): RomCatalog {
  const tagIds = [...romEntry(catalog, name).tagIds]
  const from = tagIds.indexOf(tagId)
  const to = from + offset
  if (from < 0 || to < 0 || to >= tagIds.length) return catalog
  ;[tagIds[from], tagIds[to]] = [tagIds[to], tagIds[from]]
  return withEntry(catalog, name, { tagIds })
}

export function isFavorite(catalog: RomCatalog, name: string): boolean {
  return romEntry(catalog, name).favorite === true
}

export function toggleFavorite(catalog: RomCatalog, name: string): RomCatalog {
  return withEntry(catalog, name, { favorite: !isFavorite(catalog, name) })
}

export function describeRom(catalog: RomCatalog, name: string, description: string): RomCatalog {
  return withEntry(catalog, name, { description })
}

function cleanFields(fields: TagFields): TagFields {
  return {
    code: fields.code,
    name: fields.name.trim(),
    description: fields.description.trim(),
    color: fields.color,
  }
}
