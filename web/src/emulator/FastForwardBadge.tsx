import { useI18n } from '../i18n/useI18n'

interface FastForwardBadgeProps {
  fadeOut: boolean
}

export function FastForwardBadge({ fadeOut }: FastForwardBadgeProps) {
  const { t } = useI18n()
  const className = fadeOut ? 'lcd fast-forward-badge fading' : 'lcd fast-forward-badge'
  return (
    <span className={className} title={t.app.emulatorToolbar.fastForward}>
      ▶▶<small>×2</small>
    </span>
  )
}
