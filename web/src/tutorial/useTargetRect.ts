import { useEffect, useState } from 'react'
import { tutorialTarget, type TutorialStep } from './steps'

export interface TargetRect {
  top: number
  left: number
  width: number
  height: number
}

function sameRect(a: TargetRect | null, b: TargetRect | null): boolean {
  if (!a || !b) return a === b
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height
}

function measure(step: TutorialStep): TargetRect | null {
  const target = tutorialTarget(step)
  if (!target) return null
  const { top, left, width, height } = target.getBoundingClientRect()
  return width === 0 && height === 0 ? null : { top, left, width, height }
}

export function useTargetRect(step: TutorialStep): TargetRect | null {
  const [rect, setRect] = useState<TargetRect | null>(null)

  useEffect(() => {
    tutorialTarget(step)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    let frame = requestAnimationFrame(function follow() {
      const next = measure(step)
      setRect((current) => (sameRect(current, next) ? current : next))
      frame = requestAnimationFrame(follow)
    })
    return () => cancelAnimationFrame(frame)
  }, [step])

  return rect
}
