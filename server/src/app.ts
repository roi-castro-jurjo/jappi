import { Hono } from 'hono'
import { z } from 'zod'
import { analyzeScreen, type AnalysisResult } from './analysis/analyze.ts'
import { LruCache, hashImage } from './analysis/cache.ts'
import { describeAnalysisFailure } from './analysis/errors.ts'
import { OUTPUT_LANGUAGES, type OutputLanguage } from './analysis/prompt.ts'
import { saveCapture } from './captures.ts'
import { getConfig } from './config.ts'
import { dictionaryRoutes } from './dictionaryRoutes.ts'
import { romRoutes } from './romRoutes.ts'
import { saveRoutes } from './saveRoutes.ts'
import { settingsRoutes } from './settingsRoutes.ts'
import { ensureVoicevox, synthesizeSpeech } from './speech/voicevox.ts'
import { serveStaticApp } from './staticFiles.ts'

const MAX_IMAGE_BASE64_LENGTH = 4_000_000

const AnalyzeRequestSchema = z.object({
  image: z.string().min(1).max(MAX_IMAGE_BASE64_LENGTH),
  language: z.enum(Object.keys(OUTPUT_LANGUAGES) as [OutputLanguage, ...OutputLanguage[]]).default('es'),
})

const MAX_SPEECH_TEXT_LENGTH = 300

const SpeechRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_SPEECH_TEXT_LENGTH),
})

const cache = new LruCache<AnalysisResult>(500)
const speechCache = new LruCache<ArrayBuffer>(300)

const CROSS_ORIGIN_ISOLATION_HEADERS = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

export function createApp(webDir?: string): Hono {
  const app = new Hono()

  app.route('/api/settings', settingsRoutes)
  app.route('/api/roms', romRoutes)
  app.route('/api/saves', saveRoutes)
  app.route('/api/dictionary', dictionaryRoutes)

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

  if (webDir) {
    app.use('*', async (c, next) => {
      await next()
      for (const [header, value] of Object.entries(CROSS_ORIGIN_ISOLATION_HEADERS)) c.header(header, value)
    })
    app.get('*', serveStaticApp(webDir))
  }

  return app
}
