import { useState } from 'react'
import { applyAppearance, loadAppearance, storeAppearance, type Appearance } from './appearance'

export interface AppearanceControls {
  appearance: Appearance
  update: (changes: Partial<Appearance>) => void
  toggleMode: () => void
}

export function useAppearance(): AppearanceControls {
  const [appearance, setAppearance] = useState(loadAppearance)

  function update(changes: Partial<Appearance>) {
    const next = { ...appearance, ...changes }
    storeAppearance(next)
    applyAppearance(next)
    setAppearance(next)
  }

  function toggleMode() {
    update({ mode: appearance.mode === 'dark' ? 'light' : 'dark' })
  }

  return { appearance, update, toggleMode }
}
