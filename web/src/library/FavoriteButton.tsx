import { useI18n } from '../i18n/useI18n'

interface FavoriteButtonProps {
  favorite: boolean
  onToggle: () => void
}

export function FavoriteButton({ favorite, onToggle }: FavoriteButtonProps) {
  const { t } = useI18n()
  const label = favorite ? t.library.unpin : t.library.pin

  return (
    <button
      className={favorite ? 'icon-button favorite active' : 'icon-button favorite'}
      title={label}
      aria-label={label}
      aria-pressed={favorite}
      onClick={onToggle}
    >
      {favorite ? '★' : '☆'}
    </button>
  )
}
