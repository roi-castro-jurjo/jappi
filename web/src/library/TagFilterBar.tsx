import { useI18n } from '../i18n/useI18n'
import type { RomTag } from './romCatalog'
import { TagBadge } from './TagBadge'
import { cycleTag, EMPTY_TAG_FILTER, isFiltering, tagsIn, type TagFilter, type TagFilterMode } from './tagFilter'
import { PixelIcon } from '../ui/PixelIcon'

interface TagFilterBarProps {
  tags: RomTag[]
  filter: TagFilter
  onChange: (filter: TagFilter) => void
}

const MODES: TagFilterMode[] = ['all', 'any']

export function TagFilterBar({ tags, filter, onChange }: TagFilterBarProps) {
  const { t } = useI18n()
  const text = t.library.tags.filterBar
  const includedCount = tagsIn(filter, 'include').length

  return (
    <div className="tag-filter-bar" role="group" aria-label={text.label}>
      <span className="muted tag-filter-label" title={text.hint}>
        {text.label}
      </span>
      <div className="tag-filter-chips">
        {tags.map((tag) => {
          const state = filter.tags[tag.id] ?? 'none'
          return (
            <button
              key={tag.id}
              className={`tag-filter-chip ${state}`}
              title={`${tag.code} · ${tag.name}: ${text.states[state]}. ${text.hint}`}
              onClick={() => onChange(cycleTag(filter, tag.id))}
            >
              <span className="tag-filter-mark" aria-hidden="true">
                {state === 'include' ? '✓' : state === 'exclude' ? '✕' : ''}
              </span>
              <TagBadge tag={tag} />
            </button>
          )
        })}
      </div>
      <div className="tag-filter-mode" role="radiogroup" aria-label={text.modeLabel}>
        {MODES.map((mode) => (
          <button
            key={mode}
            role="radio"
            aria-checked={filter.mode === mode}
            className={filter.mode === mode ? 'active' : undefined}
            title={text.modeHints[mode]}
            disabled={includedCount < 2}
            onClick={() => onChange({ ...filter, mode })}
          >
            {text.modes[mode]}
          </button>
        ))}
      </div>
      <button
        className="mini-button small danger"
        title={text.clear}
        aria-label={text.clear}
        disabled={!isFiltering(filter)}
        onClick={() => onChange(EMPTY_TAG_FILTER)}
      >
        <PixelIcon name="close" />
      </button>
    </div>
  )
}
