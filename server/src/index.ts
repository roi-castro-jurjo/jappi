import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { z } from 'zod'
import { analyzeScreen, type AnalysisResult } from './analysis/analyze.ts'
import { LruCache, hashImage } from './analysis/cache.ts'
import { describeAnalysisFailure } from './analysis/errors.ts'
import { OUTPUT_LANGUAGES, type OutputLanguage } from './analysis/prompt.ts'
import { saveCapture } from './captures.ts'
import { getConfig } from './config.ts'
import { romRoutes, ROMS_DIR } from './romRoutes.ts'
import { settingsRoutes } from './settingsRoutes.ts'
import { ensureVoicevox, synthesizeSpeech } from './speech/voicevox.ts'

const MAX_IMAGE_BASE64_LENGTH = 4_000_000

const AnalyzeRequestSchema = z.object({
  image: z.string().min(1).max(MAX_IMAGE_BASE64_LENGTH),
  language: z.enum(Object.keys(OUTPUT_LANGUAGES) as [OutputLanguage, ...OutputLanguage[]]).default('es'),
})

const MAX_SPEECH_TEXT_LENGTH = 300

const SpeechRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_SPEECH_TEXT_LENGTH),
})

const LOCAL_HOST = '127.0.0.1'
const port = Number(process.env.PORT ?? 8787)
const cache = new LruCache<AnalysisResult>(500)
const speechCache = new LruCache<ArrayBuffer>(300)

const app = new Hono()

const MISSING_API_KEY_WARNING = 'Falta la API key de Claude: añádela en Ajustes (⚙) de la web'

app.route('/api/settings', settingsRoutes)
app.route('/api/roms', romRoutes)

app.post('/api/analyze', async (c) => {
  const { anthropicApiKey: apiKey, model, effort } = getConfig()
  if (!apiKey) return c.json({ error: 'missing-api-key' }, 503)

  const request = AnalyzeRequestSchema.safeParse(await c.req.json().catch(() => null))
  if (!request.success) return c.json({ error: 'invalid-request' }, 400)

  const { image, language } = request.data
  const imageHash = `${model}:${effort}:${language}:${hashImage(image)}`
  const cached = cache.get(imageHash)
  if (cached) return c.json({ ...cached, cached: true })

  try {
    const result = await analyzeScreen(image, { apiKey, model, effort, language })
    cache.set(imageHash, result)
    await saveCapture(hashImage(image), image)
    return c.json({ ...result, cached: false })
  } catch (error) {
    console.error(error)
    return c.json(describeAnalysisFailure(error), 502)
  }
})

app.get('/api/speech/status', async (c) => c.json({ available: await ensureVoicevox() }))

app.post('/api/speech', async (c) => {
  if (!(await ensureVoicevox())) return c.json({ error: 'voicevox-unavailable' }, 503)

  const request = SpeechRequestSchema.safeParse(await c.req.json().catch(() => null))
  if (!request.success) return c.json({ error: 'invalid-request' }, 400)

  const { text } = request.data
  const speaker = getConfig().voicevoxSpeaker
  const cacheKey = `${speaker}:${text}`
  try {
    const audio = speechCache.get(cacheKey) ?? (await synthesizeSpeech(text, speaker))
    speechCache.set(cacheKey, audio)
    return c.body(audio, 200, { 'Content-Type': 'audio/wav' })
  } catch (error) {
    console.error(error)
    return c.json({ error: 'speech-failed' }, 502)
  }
})

void ensureVoicevox().then((available) =>
  console.log(available ? 'VOICEVOX listo: voz activada' : 'VOICEVOX no encontrado: voz desactivada'),
)

if (!getConfig().anthropicApiKey) console.warn(MISSING_API_KEY_WARNING)

serve({ fetch: app.fetch, port, hostname: LOCAL_HOST }, () => {
  const { model, effort } = getConfig()
  console.log(`Jappi server en http://${LOCAL_HOST}:${port} (modelo ${model}, esfuerzo ${effort})`)
  console.log(`Carpeta de ROMs: ${ROMS_DIR}`)
})
