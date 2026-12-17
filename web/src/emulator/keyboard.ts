export const ANALYZE_KEY = 't'

function isTypingInForm(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement
  )
}

function isBrowserShortcut(event: KeyboardEvent): boolean {
  const isFunctionKey = /^F\d{1,2}$/.test(event.key)
  if (event.type === 'keyup') return isFunctionKey
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey
  return isFunctionKey || hasModifier || isTypingInForm(event.target)
}

export function keepBrowserShortcutsAwayFromEmulator() {
  const stopBeforeEmulator = (event: KeyboardEvent) => {
    if (isBrowserShortcut(event)) event.stopImmediatePropagation()
  }
  window.addEventListener('keydown', stopBeforeEmulator, { capture: true })
  window.addEventListener('keyup', stopBeforeEmulator, { capture: true })
}

export function isPlainKeyPress(event: KeyboardEvent, key: string): boolean {
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey
  return event.key.toLowerCase() === key && !event.repeat && !hasModifier && !isTypingInForm(event.target)
}
