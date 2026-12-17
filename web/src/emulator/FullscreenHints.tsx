import { ANALYZE_KEY } from './keyboard'
import { useI18n } from '../i18n/useI18n'

interface FullscreenHintsProps {
  paused: boolean
  pauseKey: string | null
  exitKey: string | null
}

export function FullscreenHints({ paused, pauseKey, exitKey }: FullscreenHintsProps) {
  const { t } = useI18n()
  return (
    <ul className="fullscreen-hints" aria-label={t.app.fullscreen.hints}>
      <li>
        <kbd>{ANALYZE_KEY.toUpperCase()}</kbd> {t.app.menu.analyze}
      </li>
      {pauseKey && (
        <li>
          <kbd>{pauseKey}</kbd> {paused ? t.app.menu.resume : t.app.menu.pause}
        </li>
      )}
      <li>
        {exitKey && (
          <>
            <kbd>{exitKey}</kbd> /{' '}
          </>
        )}
        <kbd>Esc</kbd> {t.app.fullscreen.exit}
      </li>
    </ul>
  )
}
