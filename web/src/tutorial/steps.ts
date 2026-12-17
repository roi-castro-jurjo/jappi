export const TUTORIAL_STEPS = [
  'library',
  'settings',
  'analyze',
  'analysis',
  'review',
  'history',
  'stats',
  'saveStates',
  'controls',
] as const

export type TutorialStep = (typeof TUTORIAL_STEPS)[number]

const SHARED_TARGETS: Partial<Record<TutorialStep, string>> = {
  analysis: 'side-panel',
  review: 'side-panel',
}

export function tutorialTarget(step: TutorialStep): HTMLElement | null {
  const target = SHARED_TARGETS[step] ?? step
  return document.querySelector<HTMLElement>(`[data-tutorial="${target}"]`)
}
