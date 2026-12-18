import { useI18n } from '../i18n/useI18n'

const SLOW_FPS = 58

interface FpsCounterProps {
  fps: number | null
  className?: string
}

export function FpsCounter({ fps, className }: FpsCounterProps) {
  const { t } = useI18n()
  const classes = ['lcd', fps !== null && fps < SLOW_FPS && 'slow', className].filter(Boolean).join(' ')
  return (
    <span className={classes} title={t.app.framesPerSecond}>
      {fps ?? '--'}
      <small>FPS</small>
    </span>
  )
}
