import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { z } from 'zod'
import { analyzeScreen, type AnalysisResult } from './analysis/analyze.ts'
import { LruCache, hashImage } from './analysis/cache.ts'
import { describeAnalysisFailure } from './analysis/errors.ts'
import { saveCapture } from './captures.ts'

const MAX_IMAGE_BASE64_LENGTH = 4_000_000

const AnalyzeRequestSchema = z.object({
  image: z.string().min(1).max(MAX_IMAGE_BASE64_LENGTH),
})

const EffortSchema = z.enum(['low', 'medium', 'high', 'xhigh', 'max'])

const options = {
  model: process.env.JAPPI_MODEL ?? 'claude-haiku-5-5',
  effort: EffortSchema.parse(process.env.JAPPI_EFFORT ?? 'low'),
}
const port = Number(process.env.PORT ?? 8787)
const cache = new LruCache<AnalysisResult>(500)

const app = new Hono()

const MISSING_API_KEY_MESSAGE = 'Falta ANTHROPIC_API_KEY: copia server/.env.example a server/.env y pon tu key'

app.post('/api/analyze', async (c) => {
  if (!process.env.ANTHROPIC_API_KEY) return c.json({ error: MISSING_API_KEY_MESSAGE }, 503)

  const request = AnalyzeRequestSchema.safeParse(await c.req.json().catch(() => null))
  if (!request.success) return c.json({ error: 'Petición no válida' }, 400)

  const { image } = request.data
  const imageHash = hashImage(image)
  const cached = cache.get(imageHash)
  if (cached) return c.json({ ...cached, cached: true })

  try {
    const result = await analyzeScreen(image, options)
    cache.set(imageHash, result)
    await saveCapture(imageHash, image)
    return c.json({ ...result, cached: false })
  } catch (error) {
    console.error(error)
    return c.json({ error: describeAnalysisFailure(error) }, 502)
  }
})

if (!process.env.ANTHROPIC_API_KEY) console.warn(MISSING_API_KEY_MESSAGE)

serve({ fetch: app.fetch, port }, () => {
  console.log(`Jappi server en http://localhost:${port} (modelo ${options.model}, esfuerzo ${options.effort})`)
})
