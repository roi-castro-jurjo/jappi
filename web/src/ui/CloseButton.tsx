import { useI18n } from '../i18n/useI18n'
import { PixelIcon } from './PixelIcon'

interface CloseButtonProps {
  onClick: () => void
  label?: string
  className?: string
}

export function CloseButton({ onClick, label, className }: CloseButtonProps) {
  const { t } = useI18n()
  const text = label ?? t.app.dialog.close
  return (
    <button
      type="button"
      className={className ? `mini-button ${className}` : 'mini-button'}
      title={text}
      aria-label={text}
      onClick={onClick}
    >
      <PixelIcon name="close" />
    </button>
  )
}
