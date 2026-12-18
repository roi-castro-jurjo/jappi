export type TagFilterMode = 'all' | 'any'
export type TagFilterState = 'include' | 'exclude'

export interface TagFilter {
  mode: TagFilterMode
  tags: Record<string, TagFilterState>
}

export const EMPTY_TAG_FILTER: TagFilter = { mode: 'all', tags: {} }

const NEXT_STATE: Record<TagFilterState | 'none', TagFilterState | null> = {
  none: 'include',
  include: 'exclude',
  exclude: null,
}

export function cycleTag(filter: TagFilter, tagId: string): TagFilter {
  const { [tagId]: current, ...rest } = filter.tags
  const next = NEXT_STATE[current ?? 'none']
  return { ...filter, tags: next ? { ...rest, [tagId]: next } : rest }
}

export function withoutMissingTags(filter: TagFilter, existing: string[]): TagFilter {
  const known = new Set(existing)
  return { ...filter, tags: Object.fromEntries(Object.entries(filter.tags).filter(([id]) => known.has(id))) }
}

export function tagsIn(filter: TagFilter, state: TagFilterState): string[] {
  return Object.keys(filter.tags).filter((id) => filter.tags[id] === state)
}

export function isFiltering(filter: TagFilter): boolean {
  return Object.keys(filter.tags).length > 0
}

export function matchesTagFilter(filter: TagFilter, tagIds: string[]): boolean {
  const owned = new Set(tagIds)
  if (tagsIn(filter, 'exclude').some((id) => owned.has(id))) return false
  const included = tagsIn(filter, 'include')
  if (included.length === 0) return true
  return filter.mode === 'all' ? included.every((id) => owned.has(id)) : included.some((id) => owned.has(id))
}
