import type { AddressInfo } from 'node:net'
import { serve } from '@hono/node-server'
import { createApp } from './app.ts'
import { getConfig } from './config.ts'
import { ROMS_DIR } from './paths.ts'
import { ensureVoicevox } from './speech/voicevox.ts'

export const LOCAL_HOST = '127.0.0.1'

const MISSING_API_KEY_WARNING = 'Claude API key missing: add it from Settings (⚙) in the app'

export interface ServerOptions {
  port: number
  webDir?: string
}

export function startServer({ port, webDir }: ServerOptions): Promise<AddressInfo> {
  void ensureVoicevox().then((available) =>
    console.log(available ? 'VOICEVOX ready: speech enabled' : 'VOICEVOX not found: speech disabled'),
  )
  if (!getConfig().anthropicApiKey) console.warn(MISSING_API_KEY_WARNING)

  return new Promise((resolve) => {
    serve({ fetch: createApp(webDir).fetch, port, hostname: LOCAL_HOST }, (address) => {
      const { model, effort } = getConfig()
      console.log(`Jappi server on http://${LOCAL_HOST}:${address.port} (model ${model}, effort ${effort})`)
      console.log(`ROMs folder: ${ROMS_DIR}`)
      resolve(address)
    })
  })
}
