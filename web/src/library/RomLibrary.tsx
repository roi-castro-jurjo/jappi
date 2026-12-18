import { useEffect, useEffectEvent, useState } from 'react'
import { formatSavedAt } from '../history/format'
import { errorText } from '../i18n/errors'
import { useI18n } from '../i18n/useI18n'
import { inGameSaveName } from '../storage/inGameSaves'
import { openRomFolder, type RomFile } from '../storage/romLibrary'
import { loadSaveSlots, type RomSaveSummary, type SaveSlot } from '../storage/saveStates'
import { FavoriteButton } from './FavoriteButton'
import { LibraryBackup } from './LibraryBackup'
import { NicknameForm } from './NicknameForm'
import { PlayButtons } from './PlayButtons'
import { RomDetails } from './RomDetails'
import { isFavorite, romEntry, romTags, toggleFavorite, VISIBLE_TAGS, type RomCatalog, type RomTag } from './romCatalog'
import { RomIcon } from './RomIcon'
import { bannerTitle, formatOf, megabytes, romDisplayName, romTitle } from './romNames'
import { formatPlaytime } from './playtime'
import { TagBadge } from './TagBadge'
import { TagManager } from './TagManager'
import type { GameLibrary } from './useGameLibrary'
import { useObjectUrl } from './useObjectUrl'
import './library.css'

const SORT_ORDERS = ['recent', 'playtime', 'name', 'size', 'tag'] as const

const ALL_TAGS = ''

type SortOrder = (typeof SORT_ORDERS)[number]

type LibraryView = { kind: 'list' } | { kind: 'rom'; name: string } | { kind: 'tags'; returnTo: string | null }

function sortRoms(roms: RomFile[], order: SortOrder, library: GameLibrary): RomFile[] {
  const { playedAt, playtime, nicknames, catalog } = library
  const byName = (a: RomFile, b: RomFile) =>
    romDisplayName(a.name, nicknames).localeCompare(romDisplayName(b.name, nicknames))
  const firstTag = (rom: RomFile) => romTags(catalog, rom.name)[0]?.code ?? '\uffff'
  const comparators: Record<SortOrder, (a: RomFile, b: RomFile) => number> = {
    recent: (a, b) => (playedAt[b.name] ?? 0) - (playedAt[a.name] ?? 0) || byName(a, b),
    playtime: (a, b) => (playtime[b.name] ?? 0) - (playtime[a.name] ?? 0) || byName(a, b),
    name: byName,
    size: (a, b) => b.size - a.size || byName(a, b),
    tag: (a, b) => firstTag(a).localeCompare(firstTag(b)) || byName(a, b),
  }
  const favoritesFirst = (a: RomFile, b: RomFile) =>
    Number(isFavorite(catalog, b.name)) - Number(isFavorite(catalog, a.name))
  return [...roms].sort((a, b) => favoritesFirst(a, b) || comparators[order](a, b))
}

function matchesSearch(rom: RomFile, search: string, library: GameLibrary): boolean {
  if (!search) return true
  const { catalog, nicknames } = library
  const haystack = [
    rom.name,
    nicknames[rom.name] ?? '',
    ...Object.values(rom.banner?.titles ?? {}),
    romEntry(catalog, rom.name).description,
    ...romTags(catalog, rom.name).flatMap((tag) => [tag.code, tag.name]),
  ]
  return haystack.some((text) => text.toLowerCase().includes(search))
}

function hasTag(catalog: RomCatalog, rom: RomFile, tagId: string): boolean {
  return tagId === ALL_TAGS || romEntry(catalog, rom.name).tagIds.includes(tagId)
}

export interface RomLibraryProps {
  library: GameLibrary
  currentRom: string | null
  onPlay: (name: string, slot?: number) => void
}

export function RomLibrary({ library, currentRom, onPlay }: RomLibraryProps) {
  const { t } = useI18n()
  const { folder, error, playedAt, playtime, nicknames, catalog, saves, inGameSaves } = library
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState<SortOrder>('recent')
  const [tagFilter, setTagFilter] = useState(ALL_TAGS)
  const [view, setView] = useState<LibraryView>({ kind: 'list' })
  const [folderError, setFolderError] = useState<string | null>(null)

  const refreshLibrary = useEffectEvent(() => void library.refresh())

  useEffect(() => {
    const onFocus = () => refreshLibrary()
    onFocus()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [])

  const search = query.trim().toLowerCase()
  const activeTagFilter = catalog.tags.some((tag) => tag.id === tagFilter) ? tagFilter : ALL_TAGS
  const roms = sortRoms(folder?.roms ?? [], order, library).filter(
    (rom) => matchesSearch(rom, search, library) && hasTag(catalog, rom, activeTagFilter),
  )

  function openFolder() {
    setFolderError(null)
    openRomFolder().catch((e: unknown) => setFolderError(errorText(e)))
  }

  const detailedRom = view.kind === 'rom' ? folder?.roms.find((rom) => rom.name === view.name) : undefined

  if (view.kind === 'tags') {
    const back: LibraryView = view.returnTo ? { kind: 'rom', name: view.returnTo } : { kind: 'list' }
    return (
      <div className="rom-library">
        <TagManager library={library} onBack={() => setView(back)} />
      </div>
    )
  }

  if (detailedRom) {
    return (
      <div className="rom-library">
        <RomDetails
          rom={detailedRom}
          library={library}
          playing={detailedRom.name === currentRom}
          onPlay={(slot) => onPlay(detailedRom.name, slot)}
          onBack={() => setView({ kind: 'list' })}
          onManageTags={() => setView({ kind: 'tags', returnTo: detailedRom.name })}
        />
      </div>
    )
  }

  return (
    <div className="rom-library">
      <div className="rom-library-header">
        <h2>{t.library.title}</h2>
        <button className="button" title={t.library.refreshTitle} onClick={() => void library.refresh()}>
          {t.library.refresh}
        </button>
        <button className="button" onClick={openFolder}>
          {t.library.openFolder}
        </button>
      </div>
      {folder && <code className="rom-path">{folder.directory}</code>}
      {error && <p className="error">{error}</p>}
      {folderError && <p className="error">{folderError}</p>}
      {!folder && !error && <p className="muted">{t.library.loading}</p>}

      {folder && folder.roms.length === 0 && (
        <div className="rom-library-empty">
          <p>{t.library.empty}</p>
          <p className="muted">
            {t.library.emptyHintBefore}
            <code>.nds</code>, <code>.zip</code>
            {t.library.emptyHintOr}
            <code>.7z</code>
            {t.library.emptyHintAfter}
          </p>
        </div>
      )}

      {folder && folder.roms.length > 0 && (
        <div className="rom-library-filters">
          <input
            type="search"
            placeholder={t.library.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            value={activeTagFilter}
            aria-label={t.library.tags.filter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option value={ALL_TAGS}>{t.library.tags.allTags}</option>
            {catalog.tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.code} · {tag.name}
              </option>
            ))}
          </select>
          <select value={order} onChange={(e) => setOrder(e.target.value as SortOrder)}>
            {SORT_ORDERS.map((value) => (
              <option key={value} value={value}>
                {t.library.sort[value]}
              </option>
            ))}
          </select>
          <button className="button" onClick={() => setView({ kind: 'tags', returnTo: null })}>
            {t.library.tags.open}
          </button>
        </div>
      )}

      {folder && folder.roms.length > 0 && roms.length === 0 && (
        <p className="muted">{t.library.noMatches(query)}</p>
      )}

      <ul className="rom-list">
        {roms.map((rom) => (
          <RomRow
            key={rom.name}
            rom={rom}
            nickname={nicknames[rom.name] ?? null}
            tags={romTags(catalog, rom.name)}
            favorite={isFavorite(catalog, rom.name)}
            onToggleFavorite={() => library.changeCatalog((current) => toggleFavorite(current, rom.name))}
            playing={rom.name === currentRom}
            lastPlayed={playedAt[rom.name] ?? null}
            playtime={playtime[rom.name] ?? 0}
            save={saves.get(rom.name) ?? null}
            inGameSavedAt={inGameSaves.get(inGameSaveName(rom.name)) ?? null}
            onPlay={(slot) => onPlay(rom.name, slot)}
            onRename={(nickname) => library.rename(rom.name, nickname)}
            onShowDetails={() => setView({ kind: 'rom', name: rom.name })}
          />
        ))}
      </ul>

      {folder && <LibraryBackup library={library} />}
    </div>
  )
}

interface RomRowProps {
  rom: RomFile
  nickname: string | null
  tags: RomTag[]
  playing: boolean
  lastPlayed: number | null
  playtime: number
  favorite: boolean
  onToggleFavorite: () => void
  save: RomSaveSummary | null
  inGameSavedAt: number | null
  onPlay: (slot?: number) => void
  onRename: (nickname: string) => void
  onShowDetails: () => void
}

function RomRow({
  rom,
  nickname,
  tags,
  playing,
  lastPlayed,
  playtime,
  favorite,
  onToggleFavorite,
  save,
  inGameSavedAt,
  onPlay,
  onRename,
  onShowDetails,
}: RomRowProps) {
  const { t } = useI18n()
  const [slots, setSlots] = useState<SaveSlot[] | null>(null)
  const [editingName, setEditingName] = useState(false)
  const expanded = slots !== null
  const slotCount = save?.count ?? 0
  const title = romTitle(rom.name)
  const japaneseTitle = bannerTitle(rom)

  async function toggleSlots() {
    if (expanded) return setSlots(null)
    const loaded = await loadSaveSlots(rom.name)
    setSlots(loaded.filter((slot): slot is SaveSlot => slot !== null))
  }

  return (
    <li className={['rom-row', playing && 'current', favorite && 'favorite'].filter(Boolean).join(' ')}>
      <div className="rom-row-main">
        <RomIcon rom={rom} size="small" />
        <div className="rom-row-info">
          {editingName ? (
            <NicknameForm
              initial={nickname ?? title}
              placeholder={title}
              onSave={(value) => {
                onRename(value)
                setEditingName(false)
              }}
              onCancel={() => setEditingName(false)}
            />
          ) : (
            <strong>
              {nickname ?? title}
              <button
                className="icon-button rename"
                title={t.library.nickname}
                onClick={() => setEditingName(true)}
              >
                ✎
              </button>
              <FavoriteButton favorite={favorite} onToggle={onToggleFavorite} />
              {playing && <span className="rom-badge">{t.library.playingBadge}</span>}
            </strong>
          )}
          {nickname && <span className="rom-original-name">{title}</span>}
          {japaneseTitle && (
            <span className="rom-banner-title" lang="ja">
              {japaneseTitle.title}
            </span>
          )}
          <span className="muted">
            {formatOf(rom.name)} · {megabytes(rom.size)} MB ·{' '}
            {lastPlayed ? t.library.lastPlayed(formatSavedAt(lastPlayed)) : t.library.neverPlayed}
            {playtime > 0 && <> · {formatPlaytime(playtime)}</>}
          </span>
        </div>
        {tags.length > 0 && (
          <div className="rom-row-tags">
            {tags.slice(0, VISIBLE_TAGS).map((tag) => (
              <TagBadge key={tag.id} tag={tag} />
            ))}
            {tags.length > VISIBLE_TAGS && (
              <span
                className="tag-more"
                title={tags
                  .slice(VISIBLE_TAGS)
                  .map((tag) => tag.name)
                  .join(', ')}
              >
                +{tags.length - VISIBLE_TAGS}
              </span>
            )}
          </div>
        )}
        <div className="rom-row-actions">
          <PlayButtons save={save} inGameSavedAt={inGameSavedAt} playing={playing} onPlay={onPlay} />
          <button className="button" disabled={slotCount === 0} onClick={() => void toggleSlots()}>
            {slotCount === 0 ? t.library.noStates : `${t.library.states(slotCount)} ${expanded ? '▴' : '▾'}`}
          </button>
          <button className="button" onClick={onShowDetails}>
            {t.library.details.open}
          </button>
        </div>
      </div>
      {slots && (
        <ul className="rom-slots">
          {slots.map((slot) => (
            <SlotEntry key={slot.slot} slot={slot} onLoad={() => onPlay(slot.slot)} />
          ))}
        </ul>
      )}
    </li>
  )
}

function SlotEntry({ slot, onLoad }: { slot: SaveSlot; onLoad: () => void }) {
  const { t } = useI18n()
  const thumbnailUrl = useObjectUrl(slot.thumbnail)
  return (
    <li>
      <div className="rom-slot-thumbnail">{thumbnailUrl ? <img src={thumbnailUrl} alt="" /> : slot.slot}</div>
      <div className="rom-slot-info">
        <span>{slot.name}</span>
        <span className="muted">{slot.savedAt ? formatSavedAt(slot.savedAt) : t.library.savedEarlier}</span>
      </div>
      <button className="button" onClick={onLoad}>
        {t.library.load}
      </button>
    </li>
  )
}
