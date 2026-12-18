import { romIconUrl, type RomFile } from '../storage/romLibrary'
import { formatOf } from './romNames'

export function RomIcon({ rom, size }: { rom: RomFile; size: 'small' | 'large' }) {
  if (!rom.banner) {
    return (
      <span className={`rom-icon ${size} placeholder`} aria-hidden="true">
        {formatOf(rom.name)}
      </span>
    )
  }
  return <img className={`rom-icon ${size}`} src={romIconUrl(rom)} alt="" />
}
