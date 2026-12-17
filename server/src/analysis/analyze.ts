import Anthropic from '@anthropic-ai/sdk'
import type { Effort } from '../config.ts'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { AnalysisError } from './errors.ts'
import { estimateCostUsd } from './pricing.ts'
import { systemPromptFor, type OutputLanguage } from './prompt.ts'
import { ScreenAnalysisSchema, type ScreenAnalysis } from './schema.ts'

export interface AnalysisOptions {
  apiKey: string
  model: string
  effort: Effort
  language: OutputLanguage
}

export interface AnalysisResult {
  analysis: ScreenAnalysis
  model: string
  inputTokens: number
  outputTokens: number
  costUsd: number | null
  durationMs: number
}

const clients = new Map<string, Anthropic>()

export function clientFor(apiKey: string): Anthropic {
  let client = clients.get(apiKey)
  if (!client) {
    client = new Anthropic({ apiKey })
    clients.set(apiKey, client)
  }
  return client
}

export async function analyzeScreen(pngBase64: string, options: AnalysisOptions): Promise<AnalysisResult> {
  const startedAt = Date.now()
  const response = await clientFor(options.apiKey).messages.parse({
    model: options.model,
    max_tokens: 16000,
    system: systemPromptFor(options.language),
    output_config: {
      effort: options.effort,
      format: zodOutputFormat(ScreenAnalysisSchema),
    },
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/png', data: pngBase64 } },
          { type: 'text', text: 'Analyze this screen.' },
        ],
      },
    ],
  })

  if (response.stop_reason === 'refusal') throw new AnalysisError('refused')
  if (response.stop_reason === 'max_tokens') throw new AnalysisError('truncated')
  if (!response.parsed_output) throw new AnalysisError('invalid-format')

  const { input_tokens, output_tokens } = response.usage
  return {
    analysis: response.parsed_output,
    model: options.model,
    inputTokens: input_tokens,
    outputTokens: output_tokens,
    costUsd: estimateCostUsd(options.model, input_tokens, output_tokens),
    durationMs: Date.now() - startedAt,
  }
}
