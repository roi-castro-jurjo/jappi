export const TUTORIAL_STEPS = [
  'library',
  'settings',
  'analyze',
  'analysis',
  'review',
  'history',
  'stats',
  'saveStates',
  'appearance',
  'controls',
] as const

export type TutorialStep = (typeof TUTORIAL_STEPS)[number]

export function tutorialTarget(step: TutorialStep): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-tutorial="${step}"]`)
}
