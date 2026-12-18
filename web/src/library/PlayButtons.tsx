import { formatSavedAt } from '../history/format'
import { useI18n } from '../i18n/useI18n'
import type { RomSaveSummary } from '../storage/saveStates'

interface PlayButtonsProps {
  save: RomSaveSummary | null
  playing: boolean
  onPlay: (slot?: number) => void
}

export function PlayButtons({ save, playing, onPlay }: PlayButtonsProps) {
  const { t } = useI18n()
  const latest = !playing && save ? save.latest : null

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
