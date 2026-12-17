import { useState } from 'react'
import { formatSavedAt } from '../history/format'
import { useI18n } from '../i18n/useI18n'
import {
  createTag,
  deleteTag,
  normalizeTagCode,
  TAG_CODE_MAX_LENGTH,
  TAG_COLORS,
  tagProblem,
  tagUsage,
  updateTag,
  type RomTag,
  type TagFields,
} from './romCatalog'
import { TagBadge } from './TagBadge'
import type { GameLibrary } from './useGameLibrary'

const EMPTY_FIELDS: TagFields = { code: '', name: '', description: '', color: '' }
const DEFAULT_PICKER_COLOR = '#3f7fd6'

export function TagManager({ library, onBack }: { library: GameLibrary; onBack: () => void }) {
  const { t } = useI18n()
  const text = t.library.tags
  const { catalog, changeCatalog } = library
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null)

  function save(fields: TagFields) {
    changeCatalog((current) =>
      editing === 'new' ? createTag(current, fields) : updateTag(current, editing ?? '', fields),
    )
    setEditing(null)
  }

  function remove(tag: RomTag) {
    if (confirmingDelete !== tag.id) return setConfirmingDelete(tag.id)
    changeCatalog((current) => deleteTag(current, tag.id))
    setConfirmingDelete(null)
  }

  return (
    <div className="library-view">
      <div className="library-view-header">
        <button className="button" onClick={onBack}>
          ← {t.library.details.back}
        </button>
        <h2>{text.title}</h2>
        <button className="button primary" disabled={editing !== null} onClick={() => setEditing('new')}>
          {text.create}
        </button>
      </div>
      <p className="muted">{text.intro(TAG_CODE_MAX_LENGTH)}</p>

      {editing === 'new' && (
        <TagForm
          initial={EMPTY_FIELDS}
          problemOf={(fields) => tagProblem(catalog, fields, null)}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {catalog.tags.length === 0 && editing !== 'new' && <p className="muted">{text.empty}</p>}

      <ul className="tag-list">
        {catalog.tags.map((tag) =>
          editing === tag.id ? (
            <li key={tag.id}>
              <TagForm
                initial={tag}
                problemOf={(fields) => tagProblem(catalog, fields, tag.id)}
                onSave={save}
                onCancel={() => setEditing(null)}
              />
            </li>
          ) : (
            <li key={tag.id} className="tag-entry">
              <TagBadge tag={tag} />
              <div className="tag-entry-info">
                <strong>{tag.name}</strong>
                {tag.description && <span>{tag.description}</span>}
                <span className="muted">
                  {text.createdAt(formatSavedAt(tag.createdAt))} · {text.usage(tagUsage(catalog, tag.id))}
                </span>
              </div>
              <div className="tag-entry-actions">
                <button className="button" disabled={editing !== null} onClick={() => setEditing(tag.id)}>
                  {text.edit}
                </button>
                <button
                  className={confirmingDelete === tag.id ? 'button danger' : 'button'}
                  onClick={() => remove(tag)}
                  onBlur={() => setConfirmingDelete(null)}
                >
                  {confirmingDelete === tag.id ? text.confirmDelete : text.delete}
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
    </div>
  )
}

interface TagFormProps {
  initial: Pick<RomTag, 'code' | 'name' | 'description' | 'color'>
  problemOf: (fields: TagFields) => ReturnType<typeof tagProblem>
  onSave: (fields: TagFields) => void
  onCancel: () => void
}

function TagForm({ initial, problemOf, onSave, onCancel }: TagFormProps) {
  const { t } = useI18n()
  const text = t.library.tags
  const [fields, setFields] = useState<TagFields>({
    code: initial.code,
    name: initial.name,
    description: initial.description,
    color: initial.color ?? '',
  })
  const [touched, setTouched] = useState(false)
  const problem = problemOf(fields)

  return (
    <form
      className="tag-form"
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        if (!problem) onSave(fields)
      }}
    >
      <label>
        <span>{text.code}</span>
        <input
          autoFocus
          className="tag-code-input"
          value={fields.code}
          maxLength={TAG_CODE_MAX_LENGTH}
          placeholder="PKM"
          onChange={(e) => setFields({ ...fields, code: normalizeTagCode(e.target.value) })}
        />
      </label>
      <label>
        <span>{text.name}</span>
        <input value={fields.name} maxLength={40} onChange={(e) => setFields({ ...fields, name: e.target.value })} />
      </label>
      <label className="tag-form-description">
        <span>{text.description}</span>
        <textarea
          value={fields.description}
          rows={2}
          maxLength={300}
          onChange={(e) => setFields({ ...fields, description: e.target.value })}
        />
      </label>
      <fieldset className="tag-form-colors">
        <legend>{text.color}</legend>
        <button
          type="button"
          className={fields.color === '' ? 'tag-swatch default selected' : 'tag-swatch default'}
          title={text.themeColor}
          aria-pressed={fields.color === ''}
          onClick={() => setFields({ ...fields, color: '' })}
        />
        {TAG_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={fields.color === color ? 'tag-swatch selected' : 'tag-swatch'}
            style={{ background: color }}
            title={color}
            aria-pressed={fields.color === color}
            onClick={() => setFields({ ...fields, color })}
          />
        ))}
        <label className="tag-swatch-custom" title={text.customColor}>
          <input
            type="color"
            value={fields.color || DEFAULT_PICKER_COLOR}
            aria-label={text.customColor}
            onChange={(e) => setFields({ ...fields, color: e.target.value })}
          />
        </label>
        <span className="tag-form-preview">
          <TagBadge tag={{ ...fields, code: fields.code || 'PKM', name: fields.name }} />
        </span>
      </fieldset>
      {touched && problem && (
        <p className="error">
          {problem === 'codeFormat' ? text.problems.codeFormat(TAG_CODE_MAX_LENGTH) : text.problems[problem]}
        </p>
      )}
      <div className="tag-form-actions">
        <button type="button" className="button" onClick={onCancel}>
          {t.library.cancelNickname}
        </button>
        <button type="submit" className="button primary">
          {t.library.saveNickname}
        </button>
      </div>
    </form>
  )
}
