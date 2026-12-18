import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dotgothic16'
import './index.css'
import App from './App.tsx'
import { applyAppearance, loadAppearance } from './appearance/appearance'
import { DictionaryProvider } from './dictionary/DictionaryProvider'

applyAppearance(loadAppearance())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DictionaryProvider>
      <App />
    </DictionaryProvider>
  </StrictMode>,
)
