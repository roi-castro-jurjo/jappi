import { useState } from 'react'
import { loadTheme, storeTheme, type Theme } from './localSettings'

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState(loadTheme)

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    storeTheme(next)
    applyTheme(next)
    setTheme(next)
  }

  return [theme, toggle]
}
