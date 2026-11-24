import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const crossOriginIsolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

const apiProxy = { '/api': 'http://localhost:8787' }

export default defineConfig({
  plugins: [react()],
  server: { headers: crossOriginIsolationHeaders, proxy: apiProxy },
  preview: { headers: crossOriginIsolationHeaders, proxy: apiProxy },
  optimizeDeps: { exclude: ['@thenick775/mgba-wasm'] },
  worker: { format: 'es' },
})
