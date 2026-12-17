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

function isPlainPress(event: KeyboardEvent): boolean {
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey
  return !event.repeat && !hasModifier && !isTypingInForm(event.target)
}

export function isPlainKeyPress(event: KeyboardEvent, key: string): boolean {
  return event.key.toLowerCase() === key && isPlainPress(event)
}

export function isPlainKeyCodePress(event: KeyboardEvent, keyCode: number): boolean {
  return keyCode > 0 && event.keyCode === keyCode && isPlainPress(event)
}
