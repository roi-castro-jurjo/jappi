import { formatSavedAt } from '../history/format'
import type { RomFile, RomFolder } from '../storage/romLibrary'
import './library.css'

const BYTES_PER_MEGABYTE = 1024 * 1024

function displayName(rom: RomFile): string {
  return rom.name.replace(/\.nds$/i, '')
}

export interface RomLibraryProps {
  folder: RomFolder | null
  error: string | null
  currentRom: string | null
  playedAt: Record<string, number>
  slotCounts: Map<string, number>
  onSelect: (name: string) => void
  onUpload: (rom: File) => void
}

export function RomLibrary({ folder, error, currentRom, playedAt, slotCounts, onSelect, onUpload }: RomLibraryProps) {
  const roms = [...(folder?.roms ?? [])].sort((a, b) => (playedAt[b.name] ?? 0) - (playedAt[a.name] ?? 0))
  return (
    <div className="rom-library">
      <h2>Tus juegos</h2>
      {error && <p className="error">{error}</p>}
      {!folder && !error && <p className="muted">Cargando biblioteca…</p>}
      {folder && roms.length === 0 && <p className="muted">Todavía no hay ninguna ROM.</p>}
      <ul className="rom-list">
        {roms.map((rom) => {
          const slots = slotCounts.get(rom.name) ?? 0
          const lastPlayed = playedAt[rom.name]
          return (
            <li key={rom.name}>
              <button
                className={rom.name === currentRom ? 'rom-card current' : 'rom-card'}
                onClick={() => onSelect(rom.name)}
              >
                <strong>{displayName(rom)}</strong>
                <span className="muted">
                  {(rom.size / BYTES_PER_MEGABYTE).toFixed(0)} MB
                  {' · '}
                  {lastPlayed ? `jugado ${formatSavedAt(lastPlayed)}` : 'sin jugar'}
                  {slots > 0 && ` · ${slots} ${slots === 1 ? 'estado' : 'estados'}`}
                </span>
                {rom.name === currentRom && <span className="rom-badge">Jugando</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="rom-library-footer">
        <label className="button">
          Añadir ROM…
          <input
            type="file"
            accept=".nds"
            hidden
            onChange={(e) => {
              const rom = e.target.files?.[0]
              e.target.value = ''
              if (rom) onUpload(rom)
            }}
          />
        </label>
        {folder && (
          <small className="muted">
            O copia tus <code>.nds</code> en <code>{folder.directory}</code>
          </small>
        )}
      </div>
    </div>
  )
}
