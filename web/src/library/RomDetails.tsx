import { useState } from 'react'
import { formatSavedAt } from '../history/format'
import { useI18n } from '../i18n/useI18n'
import { inGameSaveName } from '../storage/inGameSaves'
import type { RomFile } from '../storage/romLibrary'
import { describeRom, isFavorite, moveRomTag, romEntry, toggleFavorite, toggleRomTag } from './romCatalog'
import { FavoriteButton } from './FavoriteButton'
import { NicknameForm } from './NicknameForm'
import { PlayButtons } from './PlayButtons'
import { formatPlaytime } from './playtime'
import { RomIcon } from './RomIcon'
import { RomStudySummary } from './RomStudySummary'
import { RomTechnicalData } from './RomTechnicalData'
import { bannerTitle, formatOf, megabytes, romTitle } from './romNames'
import { TagBadge } from './TagBadge'
import type { GameLibrary } from './useGameLibrary'
import { PixelIcon } from '../ui/PixelIcon'
import { CloseButton } from '../ui/CloseButton'

interface RomDetailsProps {
  rom: RomFile
  library: GameLibrary
  playing: boolean
  onPlay: (slot?: number) => void
  onBack: () => void
  onManageTags: () => void
}

export function RomDetails({ rom, library, playing, onPlay, onBack, onManageTags }: RomDetailsProps) {
  const { t } = useI18n()
  const text = t.library.details
  const { catalog, changeCatalog, nicknames, playedAt, playtime, saves, inGameSaves } = library
  const seconds = playtime[rom.name] ?? 0
  const save = saves.get(rom.name) ?? null
  const inGameSavedAt = inGameSaves.get(inGameSaveName(rom.name)) ?? null
  const entry = romEntry(catalog, rom.name)
  const [description, setDescription] = useState(entry.description)
  const [editingName, setEditingName] = useState(false)
  const nickname = nicknames[rom.name]
  const title = romTitle(rom.name)
  const lastPlayed = playedAt[rom.name]
  const japaneseTitle = bannerTitle(rom)
  const englishTitle = bannerTitle(rom, 'en')
  const showEnglish = englishTitle && englishTitle.title !== japaneseTitle?.title
  const assigned = entry.tagIds.flatMap((id) => catalog.tags.find((tag) => tag.id === id) ?? [])
  const available = catalog.tags.filter((tag) => !entry.tagIds.includes(tag.id))

  function saveDescription() {
    if (description.trim() !== entry.description) {
      changeCatalog((current) => describeRom(current, rom.name, description.trim()))
    }
  }

  return (
    <div className="library-view">
      <div className="library-view-header">
        <button className="button" onClick={onBack}>
          ← {text.back}
        </button>
        <div className="library-view-actions">
          <PlayButtons save={save} inGameSavedAt={inGameSavedAt} playing={playing} onPlay={onPlay} />
        </div>
      </div>

      <div className="rom-details-heading">
        <RomIcon rom={rom} size="large" />
        <div className="rom-details-title">
          {editingName ? (
            <NicknameForm
              initial={nickname ?? title}
              placeholder={title}
              onSave={(value) => {
                library.rename(rom.name, value)
                setEditingName(false)
              }}
              onCancel={() => setEditingName(false)}
            />
          ) : (
            <h2>
              {nickname ?? title}
              <button
                className="mini-button small rename"
                title={t.library.nickname}
                aria-label={t.library.nickname}
                onClick={() => setEditingName(true)}
              >
                <PixelIcon name="pencil" />
              </button>
              <FavoriteButton
                favorite={isFavorite(catalog, rom.name)}
                onToggle={() => changeCatalog((current) => toggleFavorite(current, rom.name))}
              />
            </h2>
          )}
          {nickname && <span className="rom-original-name">{title}</span>}
          {japaneseTitle && (
            <span className="rom-banner-title" lang="ja">
              {japaneseTitle.title}
            </span>
          )}
        </div>
      </div>

      <dl className="rom-details-facts">
        {showEnglish && (
          <>
            <dt>{text.englishTitle}</dt>
            <dd>{englishTitle.title}</dd>
          </>
        )}
        {japaneseTitle?.publisher && (
          <>
            <dt>{text.publisher}</dt>
            <dd>{japaneseTitle.publisher}</dd>
          </>
        )}
        <dt>{text.file}</dt>
        <dd>
          <code title={rom.path}>{rom.path}</code>
        </dd>
        <dt>{text.format}</dt>
        <dd>
          {formatOf(rom.name)} · {megabytes(rom.size)} MB
        </dd>
        <dt>{text.lastPlayed}</dt>
        <dd>{lastPlayed ? formatSavedAt(lastPlayed) : t.library.neverPlayed}</dd>
        <dt>{text.playtime}</dt>
        <dd>{seconds > 0 ? formatPlaytime(seconds) : t.library.neverPlayed}</dd>
        <dt>{text.inGameSave}</dt>
        <dd>{inGameSavedAt ? formatSavedAt(inGameSavedAt) : text.noInGameSave}</dd>
        <dt>{text.saveStates}</dt>
        <dd>{save?.count ?? 0}</dd>
      </dl>

      <RomTechnicalData rom={rom} library={library} />

      <RomStudySummary rom={rom.name} />

      <section className="rom-details-section">
        <h3>{text.description}</h3>
        <textarea
          value={description}
          rows={4}
          maxLength={2000}
          placeholder={text.descriptionPlaceholder}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={saveDescription}
        />
      </section>

      <section className="rom-details-section">
        <div className="rom-details-section-header">
          <h3>{text.tags}</h3>
          <button className="button" onClick={onManageTags}>
            {text.manageTags}
          </button>
        </div>
        <p className="muted">{text.tagsHint}</p>
        {assigned.length === 0 && <p className="muted">{text.noTags}</p>}
        <ul className="rom-assigned-tags">
          {assigned.map((tag, index) => (
            <li key={tag.id}>
              <TagBadge tag={tag} />
              <span className="rom-assigned-tag-name">{tag.name}</span>
              <button
                className="mini-button small"
                title={text.moveUp}
                aria-label={text.moveUp}
                disabled={index === 0}
                onClick={() => changeCatalog((current) => moveRomTag(current, rom.name, tag.id, -1))}
              >
                <PixelIcon name="up" />
              </button>
              <button
                className="mini-button small"
                title={text.moveDown}
                aria-label={text.moveDown}
                disabled={index === assigned.length - 1}
                onClick={() => changeCatalog((current) => moveRomTag(current, rom.name, tag.id, 1))}
              >
                <PixelIcon name="down" />
              </button>
              <CloseButton
                className="small danger"
                label={text.removeTag}
                onClick={() => changeCatalog((current) => toggleRomTag(current, rom.name, tag.id))}
              />
            </li>
          ))}
        </ul>
        {available.length > 0 && (
          <div className="rom-available-tags">
            <span className="muted">{text.addTag}</span>
            {available.map((tag) => (
              <button
                key={tag.id}
                className="tag-add"
                title={tag.name}
                onClick={() => changeCatalog((current) => toggleRomTag(current, rom.name, tag.id))}
              >
                + <TagBadge tag={tag} />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
