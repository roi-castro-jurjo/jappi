import { useEffect, useEffectEvent, useState } from 'react'
import { formatSavedAt } from '../history/format'
import { errorText } from '../i18n/errors'
import { useI18n } from '../i18n/useI18n'
import { openRomFolder, type RomFile } from '../storage/romLibrary'
import { loadSaveSlots, type SaveSlot } from '../storage/saveStates'
import { ROM_EXTENSION, romTitle } from './romNames'
import type { GameLibrary } from './useGameLibrary'
import { useObjectUrl } from './useObjectUrl'
import './library.css'

const BYTES_PER_MEGABYTE = 1024 * 1024

const SORT_ORDERS = ['recent', 'name', 'size'] as const

type SortOrder = (typeof SORT_ORDERS)[number]

function formatOf(rom: RomFile): string {
  return rom.name.match(ROM_EXTENSION)?.[1].toUpperCase() ?? ''
}

function sortRoms(roms: RomFile[], order: SortOrder, playedAt: Record<string, number>): RomFile[] {
  const byName = (a: RomFile, b: RomFile) => a.name.localeCompare(b.name)
  const comparators: Record<SortOrder, (a: RomFile, b: RomFile) => number> = {
    recent: (a, b) => (playedAt[b.name] ?? 0) - (playedAt[a.name] ?? 0) || byName(a, b),
    name: byName,
    size: (a, b) => b.size - a.size || byName(a, b),
  }
  return [...roms].sort(comparators[order])
}

export interface RomLibraryProps {
  library: GameLibrary
  currentRom: string | null
  onPlay: (name: string, slot?: number) => void
}

export function RomLibrary({ library, currentRom, onPlay }: RomLibraryProps) {
  const { t } = useI18n()
  const { folder, error, playedAt, slotCounts } = library
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState<SortOrder>('recent')
  const [folderError, setFolderError] = useState<string | null>(null)

  const refreshLibrary = useEffectEvent(() => void library.refresh())

  useEffect(() => {
    const onFocus = () => refreshLibrary()
    onFocus()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [])

  const roms = sortRoms(folder?.roms ?? [], order, playedAt).filter((rom) =>
    rom.name.toLowerCase().includes(query.trim().toLowerCase()),
  )

  function openFolder() {
    setFolderError(null)
    openRomFolder().catch((e: unknown) => setFolderError(errorText(e)))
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
          <select value={order} onChange={(e) => setOrder(e.target.value as SortOrder)}>
            {SORT_ORDERS.map((value) => (
              <option key={value} value={value}>
                {t.library.sort[value]}
              </option>
            ))}
          </select>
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
            playing={rom.name === currentRom}
            lastPlayed={playedAt[rom.name] ?? null}
            slotCount={slotCounts.get(rom.name) ?? 0}
            onPlay={(slot) => onPlay(rom.name, slot)}
          />
        ))}
      </ul>
    </div>
  )
}

interface RomRowProps {
  rom: RomFile
  playing: boolean
  lastPlayed: number | null
  slotCount: number
  onPlay: (slot?: number) => void
}

function RomRow({ rom, playing, lastPlayed, slotCount, onPlay }: RomRowProps) {
  const { t } = useI18n()
  const [slots, setSlots] = useState<SaveSlot[] | null>(null)
  const expanded = slots !== null

  async function toggleSlots() {
    if (expanded) return setSlots(null)
    const loaded = await loadSaveSlots(rom.name)
    setSlots(loaded.filter((slot): slot is SaveSlot => slot !== null))
  }

  return (
    <li className={playing ? 'rom-row current' : 'rom-row'}>
      <div className="rom-row-main">
        <div className="rom-row-info">
          <strong>
            {romTitle(rom.name)}
            {playing && <span className="rom-badge">{t.library.playingBadge}</span>}
          </strong>
          <code className="rom-path" title={rom.path}>
            {rom.path}
          </code>
          <span className="muted">
            {formatOf(rom)} · {(rom.size / BYTES_PER_MEGABYTE).toFixed(0)} MB ·{' '}
            {lastPlayed ? t.library.lastPlayed(formatSavedAt(lastPlayed)) : t.library.neverPlayed}
          </span>
        </div>
        <div className="rom-row-actions">
          <button className="button primary" disabled={playing} onClick={() => onPlay()}>
            {playing ? t.library.inGame : t.library.play}
          </button>
          <button className="button" disabled={slotCount === 0} onClick={() => void toggleSlots()}>
            {slotCount === 0 ? t.library.noStates : `${t.library.states(slotCount)} ${expanded ? '▴' : '▾'}`}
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
