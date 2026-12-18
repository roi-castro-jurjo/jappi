import { useI18n } from '../i18n/useI18n'
import type { RomFile } from '../storage/romLibrary'
import { duplicatesOf, makerName, regionOf } from './romHeader'
import { romDisplayName } from './romNames'
import type { GameLibrary } from './useGameLibrary'

interface RomTechnicalDataProps {
  rom: RomFile
  library: GameLibrary
}

export function RomTechnicalData({ rom, library }: RomTechnicalDataProps) {
  const { t } = useI18n()
  const text = t.library.details.technical
  const { header } = rom
  if (!header) return null

  const region = regionOf(header)
  const maker = makerName(header)
  const duplicates = duplicatesOf(rom, library.folder?.roms ?? [])

  return (
    <section className="rom-details-section">
      <h3>{text.title}</h3>
      <dl className="rom-details-facts">
        <dt>{text.gameCode}</dt>
        <dd>
          <code>{header.gameCode}</code>
        </dd>
        <dt>{text.region}</dt>
        <dd>{region ? text.regions[region] : text.unknown}</dd>
        <dt>{text.maker}</dt>
        <dd>{maker ? `${maker} (${header.makerCode})` : text.unknownMaker(header.makerCode)}</dd>
        <dt>{text.console}</dt>
        <dd>{text.units[header.unit]}</dd>
        <dt>{text.revision}</dt>
        <dd>{header.revision}</dd>
        {header.internalTitle && (
          <>
            <dt>{text.internalTitle}</dt>
            <dd>
              <code>{header.internalTitle}</code>
            </dd>
          </>
        )}
      </dl>
      {duplicates.length > 0 && (
        <div className="rom-details-duplicates">
          <p>{text.duplicates(duplicates.length)}</p>
          <ul>
            {duplicates.map((duplicate) => (
              <li key={duplicate.name}>{romDisplayName(duplicate.name, library.nicknames)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
