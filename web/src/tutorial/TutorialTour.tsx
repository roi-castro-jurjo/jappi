import { useEffect, type CSSProperties } from 'react'
import { useI18n } from '../i18n/useI18n'
import { TUTORIAL_STEPS, type TutorialStep } from './steps'
import { useTargetRect, type TargetRect } from './useTargetRect'
import './Tutorial.css'

const BUBBLE_WIDTH = 340
const BUBBLE_ESTIMATED_HEIGHT = 240
const GAP = 16
const MARGIN = 12
const SPOTLIGHT_PADDING = 6

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function bubbleStyle(rect: TargetRect | null): CSSProperties {
  if (!rect) return { width: BUBBLE_WIDTH, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
  const right = rect.left + rect.width
  const fitsRight = right + GAP + BUBBLE_WIDTH <= innerWidth - MARGIN
  const fitsLeft = rect.left - GAP - BUBBLE_WIDTH >= MARGIN
  const centered = rect.left + rect.width / 2 - BUBBLE_WIDTH / 2
  const left = fitsRight ? right + GAP : fitsLeft ? rect.left - GAP - BUBBLE_WIDTH : centered
  const besideTarget = fitsRight || fitsLeft
  const top = besideTarget ? rect.top : rect.top + rect.height + GAP
  return {
    width: BUBBLE_WIDTH,
    left: clamp(left, MARGIN, innerWidth - BUBBLE_WIDTH - MARGIN),
    top: clamp(top, MARGIN, innerHeight - BUBBLE_ESTIMATED_HEIGHT - MARGIN),
  }
}

function spotlightStyle(rect: TargetRect): CSSProperties {
  return {
    top: rect.top - SPOTLIGHT_PADDING,
    left: rect.left - SPOTLIGHT_PADDING,
    width: rect.width + SPOTLIGHT_PADDING * 2,
    height: rect.height + SPOTLIGHT_PADDING * 2,
  }
}

interface TutorialTourProps {
  step: TutorialStep
  onStepChange: (step: TutorialStep) => void
  onExit: () => void
}

function stepAt(index: number): TutorialStep {
  return TUTORIAL_STEPS[Math.min(Math.max(index, 0), TUTORIAL_STEPS.length - 1)]
}

export function TutorialTour({ step, onStepChange, onExit }: TutorialTourProps) {
  const { t } = useI18n()
  const index = TUTORIAL_STEPS.indexOf(step)
  const rect = useTargetRect(step)
  const isLast = index === TUTORIAL_STEPS.length - 1
  const copy = t.tutorial.steps[step]

  function next() {
    if (isLast) onExit()
    else onStepChange(stepAt(index + 1))
  }

  function previous() {
    onStepChange(stepAt(index - 1))
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onExit()
      else if (event.key === 'ArrowRight') onStepChange(stepAt(index + 1))
      else if (event.key === 'ArrowLeft') onStepChange(stepAt(index - 1))
      else return
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [index, onStepChange, onExit])

  return (
    <div className="tutorial-layer">
      <div className={rect ? 'tutorial-blocker' : 'tutorial-blocker dimmed'} />
      {rect && <div className="tutorial-spotlight" style={spotlightStyle(rect)} />}
      <section className="tutorial-bubble box" style={bubbleStyle(rect)} role="dialog" aria-labelledby="tutorial-title">
        <h3 id="tutorial-title">{copy.title}</h3>
        <p>{copy.body}</p>
        <div className="tutorial-actions">
          <button className="button" onClick={previous} disabled={index === 0}>
            {t.tutorial.previous}
          </button>
          <button className="button primary" onClick={next} autoFocus>
            {isLast ? t.tutorial.finish : t.tutorial.next}
          </button>
        </div>
      </section>
      <aside className="tutorial-corner box">
        <span className="tutorial-progress">{t.tutorial.progress(index + 1, TUTORIAL_STEPS.length)}</span>
        <button className="button danger" onClick={onExit}>
          {t.tutorial.exit}
        </button>
      </aside>
    </div>
  )
}
