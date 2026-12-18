import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dotgothic16'
import './index.css'
import App from './App.tsx'
import { applyAppearance, loadAppearance } from './appearance/appearance'
import { DictionaryProvider } from './dictionary/DictionaryProvider'
import { getLanguage, loadLanguage } from './i18n/store'

applyAppearance(loadAppearance())

void loadLanguage(getLanguage()).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <DictionaryProvider>
        <App />
      </DictionaryProvider>
    </StrictMode>,
  ),
)
