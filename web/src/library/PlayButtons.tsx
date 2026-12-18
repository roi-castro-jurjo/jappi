import { formatSavedAt } from '../history/format'
import { useI18n } from '../i18n/useI18n'
import type { RomSaveSummary } from '../storage/saveStates'

interface PlayButtonsProps {
  save: RomSaveSummary | null
  inGameSavedAt: number | null
  playing: boolean
  onPlay: (slot?: number) => void
}

export function PlayButtons({ save, inGameSavedAt, playing, onPlay }: PlayButtonsProps) {
  const { t } = useI18n()
  const latest = !playing && save ? save.latest : null
  const inGameIsNewer = latest !== null && inGameSavedAt !== null && inGameSavedAt > (latest.savedAt ?? 0)

  if (latest && inGameIsNewer) {
    return (
      <button
        className="button primary"
        title={t.library.continueInGameTitle(formatSavedAt(inGameSavedAt), latest.name)}
        onClick={() => onPlay()}
      >
        {t.library.continue}
      </button>
    )
  }

  return (
    <>
      {latest && (
        <button
          className="button primary"
          title={t.library.continueTitle(latest.name, latest.savedAt ? formatSavedAt(latest.savedAt) : null)}
          onClick={() => onPlay(latest.slot)}
        >
          {t.library.continue}
        </button>
      )}
      <button
        className={latest ? 'button' : 'button primary'}
        title={latest ? t.library.playTitle : undefined}
        disabled={playing}
        onClick={() => onPlay()}
      >
        {playing ? t.library.inGame : t.library.play}
      </button>
    </>
  )
}
