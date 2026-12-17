import { useEffect, useEffectEvent, useState } from 'react'
import { formatSavedAt } from '../history/format'
import { openRomFolder, type RomFile } from '../storage/romLibrary'
import { loadSaveSlots, type SaveSlot } from '../storage/saveStates'
import type { GameLibrary } from './useGameLibrary'
import { useObjectUrl } from './useObjectUrl'
import './library.css'

const BYTES_PER_MEGABYTE = 1024 * 1024
const ROM_EXTENSION = /\.(nds|zip|7z)$/i

type SortOrder = 'recent' | 'name' | 'size'

const SORT_LABELS: Record<SortOrder, string> = {
  recent: 'Jugados recientemente',
  name: 'Nombre',
  size: 'Tamaño',
}

function displayName(rom: RomFile): string {
  return rom.name.replace(ROM_EXTENSION, '')
}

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
    openRomFolder().catch((e: Error) => setFolderError(e.message))
  }

  return (
    <div className="rom-library">
      <div className="rom-library-header">
        <h2>Biblioteca</h2>
        <button className="button" title="Volver a leer la carpeta" onClick={() => void library.refresh()}>
          ↻ Actualizar
        </button>
        <button className="button" onClick={openFolder}>
          Abrir carpeta
        </button>
      </div>
      {folder && <code className="rom-path">{folder.directory}</code>}
      {error && <p className="error">{error}</p>}
      {folderError && <p className="error">{folderError}</p>}
      {!folder && !error && <p className="muted">Cargando biblioteca…</p>}

      {folder && folder.roms.length === 0 && (
        <div className="rom-library-empty">
          <p>No hay ninguna ROM en la carpeta.</p>
          <p className="muted">
            Copia tus archivos <code>.nds</code>, <code>.zip</code> o <code>.7z</code> en la carpeta de arriba y pulsa
            Actualizar.
          </p>
        </div>
      )}

      {folder && folder.roms.length > 0 && (
        <div className="rom-library-filters">
          <input
            type="search"
            placeholder="Buscar…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select value={order} onChange={(e) => setOrder(e.target.value as SortOrder)}>
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}

      {folder && folder.roms.length > 0 && roms.length === 0 && (
        <p className="muted">Ninguna ROM coincide con «{query}».</p>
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
            {displayName(rom)}
            {playing && <span className="rom-badge">Jugando</span>}
          </strong>
          <code className="rom-path" title={rom.path}>
            {rom.path}
          </code>
          <span className="muted">
            {formatOf(rom)} · {(rom.size / BYTES_PER_MEGABYTE).toFixed(0)} MB ·{' '}
            {lastPlayed ? `jugado ${formatSavedAt(lastPlayed)}` : 'sin jugar'}
          </span>
        </div>
        <div className="rom-row-actions">
          <button className="button primary" disabled={playing} onClick={() => onPlay()}>
            {playing ? 'En juego' : 'Jugar'}
          </button>
          <button className="button" disabled={slotCount === 0} onClick={() => void toggleSlots()}>
            {slotCount === 0 ? 'Sin estados' : `Estados (${slotCount}) ${expanded ? '▴' : '▾'}`}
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
  const thumbnailUrl = useObjectUrl(slot.thumbnail)
  return (
    <li>
      <div className="rom-slot-thumbnail">{thumbnailUrl ? <img src={thumbnailUrl} alt="" /> : slot.slot}</div>
      <div className="rom-slot-info">
        <span>{slot.name}</span>
        <span className="muted">{slot.savedAt ? formatSavedAt(slot.savedAt) : 'Guardado antes'}</span>
      </div>
      <button className="button" onClick={onLoad}>
        Cargar
      </button>
    </li>
  )
}
