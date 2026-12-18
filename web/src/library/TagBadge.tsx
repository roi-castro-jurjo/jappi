import type { CSSProperties } from 'react'
import type { RomTag } from './romCatalog'

export function TagBadge({ tag }: { tag: Pick<RomTag, 'code' | 'name' | 'description' | 'color'> }) {
  const style = tag.color ? ({ '--tag-color': tag.color } as CSSProperties) : undefined
  return (
    <span className="tag-badge" style={style} title={tag.description ? `${tag.name} · ${tag.description}` : tag.name}>
      {tag.code}
    </span>
  )
}
