import { useI18n } from '../i18n/useI18n'
import { PixelIcon } from '../ui/PixelIcon'

interface FavoriteButtonProps {
  favorite: boolean
  onToggle: () => void
}

export function FavoriteButton({ favorite, onToggle }: FavoriteButtonProps) {
  const { t } = useI18n()
  const label = favorite ? t.library.unpin : t.library.pin

  return (
    <button
      className={favorite ? 'mini-button small favorite active' : 'mini-button small favorite'}
      title={label}
      aria-label={label}
      aria-pressed={favorite}
      onClick={onToggle}
    >
      <PixelIcon name="star" />
    </button>
  )
}
