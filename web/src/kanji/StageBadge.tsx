import { useI18n } from '../i18n/useI18n'
import type { Stage } from './mastery'

export function StageBadge({ stage }: { stage: Stage }) {
  const { t } = useI18n()
  return <span className={`stage-badge stage-${stage}`}>{t.kanji.stages[stage]}</span>
}
