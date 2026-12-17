import { Hono } from 'hono'
import { z } from 'zod'
import { clientFor } from './analysis/analyze.ts'
import { describeAnalysisFailure } from './analysis/errors.ts'
import { PRICES } from './analysis/pricing.ts'
import { EFFORTS, EffortSchema, getConfig, MODELS, ModelSchema, updateConfig, type ServerConfig } from './config.ts'
import { SETTINGS_FILE } from './paths.ts'
import { ensureVoicevox, listVoices } from './speech/voicevox.ts'

const VISIBLE_KEY_CHARACTERS = 4

const SettingsUpdateSchema = z.object({
  anthropicApiKey: z.string().trim().max(500).optional(),
  model: ModelSchema.optional(),
  effort: EffortSchema.optional(),
  voicevoxSpeaker: z.string().regex(/^\d+$/).optional(),
})

const ApiKeyCheckSchema = z.object({
  apiKey: z.string().trim().max(500).optional(),
})

function maskApiKey(apiKey: string): string | null {
  if (!apiKey) return null
  return `${apiKey.slice(0, 7)}…${apiKey.slice(-VISIBLE_KEY_CHARACTERS)}`
}

function publicSettings(config: ServerConfig) {
  return {
    apiKey: maskApiKey(config.anthropicApiKey),
    model: config.model,
    effort: config.effort,
    voicevoxSpeaker: config.voicevoxSpeaker,
    models: MODELS.map((id) => ({ id, price: PRICES[id] })),
    efforts: EFFORTS,
    settingsFile: SETTINGS_FILE,
  }
}

export const settingsRoutes = new Hono()

settingsRoutes.get('/', (c) => c.json(publicSettings(getConfig())))

settingsRoutes.put('/', async (c) => {
  const request = SettingsUpdateSchema.safeParse(await c.req.json().catch(() => null))
  if (!request.success) return c.json({ error: 'invalid-settings' }, 400)
  return c.json(publicSettings(await updateConfig(request.data)))
})

settingsRoutes.post('/check-api-key', async (c) => {
  const request = ApiKeyCheckSchema.safeParse(await c.req.json().catch(() => null))
  if (!request.success) return c.json({ error: 'invalid-request' }, 400)
  const config = getConfig()
  const apiKey = request.data.apiKey || config.anthropicApiKey
  if (!apiKey) return c.json({ ok: false, error: 'no-api-key-configured' })
  try {
    const model = await clientFor(apiKey).models.retrieve(config.model)
    return c.json({ ok: true, model: model.display_name })
  } catch (error) {
    return c.json({ ok: false, ...describeAnalysisFailure(error) })
  }
})

settingsRoutes.get('/voices', async (c) => {
  if (!(await ensureVoicevox())) return c.json({ voices: [] })
  try {
    return c.json({ voices: await listVoices() })
  } catch (error) {
    console.error(error)
    return c.json({ voices: [] })
  }
})
