import type { RomTag } from './romCatalog'

export function TagBadge({ tag }: { tag: RomTag }) {
  return (
    <span className="tag-badge" title={tag.description ? `${tag.name} · ${tag.description}` : tag.name}>
      {tag.code}
    </span>
  )
}
