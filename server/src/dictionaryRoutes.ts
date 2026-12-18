import { Hono } from 'hono'
import { z } from 'zod'
import { lookUpKanji, lookUpWords, type GlossLanguage } from './dictionary.ts'

const MAX_QUERY_LENGTH = 40
const MAX_QUERIES = 4

const LanguageSchema = z.enum(['en', 'es']).catch('en')
const QuerySchema = z.string().trim().min(1).max(MAX_QUERY_LENGTH)
const CharacterSchema = z.string().regex(/^\p{Script=Han}$/u)

function glossLanguage(value: string | undefined): GlossLanguage {
  return LanguageSchema.parse(value)
}

export const dictionaryRoutes = new Hono()

dictionaryRoutes.get('/words', async (c) => {
  const queries = z
    .array(QuerySchema)
    .min(1)
    .max(MAX_QUERIES)
    .safeParse(c.req.queries('q') ?? [])
  if (!queries.success) return c.json({ error: 'invalid-request' }, 400)
  try {
    return c.json({ words: await lookUpWords(queries.data, glossLanguage(c.req.query('lang'))) })
  } catch (error) {
    console.error(error)
    return c.json({ error: 'dictionary-unavailable' }, 503)
  }
})

dictionaryRoutes.get('/kanji/:character', async (c) => {
  const character = CharacterSchema.safeParse(c.req.param('character'))
  if (!character.success) return c.json({ error: 'invalid-request' }, 400)
  try {
    return c.json({ kanji: await lookUpKanji(character.data, glossLanguage(c.req.query('lang'))) })
  } catch (error) {
    console.error(error)
    return c.json({ error: 'dictionary-unavailable' }, 503)
  }
})
