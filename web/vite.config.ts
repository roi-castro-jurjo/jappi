import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// mGBA-wasm uses pthreads (SharedArrayBuffer), which requires cross-origin isolation.
const crossOriginIsolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

export default defineConfig({
  plugins: [react()],
  server: { headers: crossOriginIsolation },
  preview: { headers: crossOriginIsolation },
  // The core locates mgba.wasm and its pthread worker via import.meta.url,
  // so it must not be pre-bundled.
  optimizeDeps: { exclude: ['@thenick775/mgba-wasm'] },
  worker: { format: 'es' },
})
