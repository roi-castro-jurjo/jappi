import { STAGE_LABELS, type Stage } from './mastery'

export function StageBadge({ stage }: { stage: Stage }) {
  return <span className={`stage-badge stage-${stage}`}>{STAGE_LABELS[stage]}</span>
}
