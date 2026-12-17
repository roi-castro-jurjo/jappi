import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

export const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'] as const

export const EFFORTS = ['low', 'medium', 'high'] as const

export const ModelSchema = z.enum(MODELS)

export const EffortSchema = z.enum(EFFORTS)

export type Effort = z.infer<typeof EffortSchema>

export interface ServerConfig {
  anthropicApiKey: string
  model: string
  effort: Effort
  voicevoxSpeaker: string
}

const ENV_PATH = fileURLToPath(new URL('../.env', import.meta.url))

const ENV_KEYS: Record<keyof ServerConfig, string> = {
  anthropicApiKey: 'ANTHROPIC_API_KEY',
  model: 'JAPPI_MODEL',
  effort: 'JAPPI_EFFORT',
  voicevoxSpeaker: 'VOICEVOX_SPEAKER',
}

const DEFAULTS: ServerConfig = {
  anthropicApiKey: '',
  model: 'claude-haiku-5-5',
  effort: 'low',
  voicevoxSpeaker: '2',
}

function configFromEnv(): ServerConfig {
  const env = process.env
  const effort = EffortSchema.safeParse(env[ENV_KEYS.effort])
  return {
    anthropicApiKey: env[ENV_KEYS.anthropicApiKey]?.trim() ?? DEFAULTS.anthropicApiKey,
    model: env[ENV_KEYS.model] || DEFAULTS.model,
    effort: effort.success ? effort.data : DEFAULTS.effort,
    voicevoxSpeaker: env[ENV_KEYS.voicevoxSpeaker] || DEFAULTS.voicevoxSpeaker,
  }
}

let config = configFromEnv()

export function getConfig(): ServerConfig {
  return config
}

async function readEnvLines(): Promise<string[]> {
  try {
    return (await readFile(ENV_PATH, 'utf8')).split(/\r?\n/)
  } catch {
    return []
  }
}

function setEnvLine(lines: string[], key: string, value: string): string[] {
  const line = `${key}=${value}`
  const index = lines.findIndex((existing) => existing.startsWith(`${key}=`))
  if (index === -1) return [...lines.filter((existing) => existing.trim() !== ''), line]
  return lines.map((existing, position) => (position === index ? line : existing))
}

export async function updateConfig(changes: Partial<ServerConfig>): Promise<ServerConfig> {
  let lines = await readEnvLines()
  for (const [field, value] of Object.entries(changes) as [keyof ServerConfig, string][]) {
    const key = ENV_KEYS[field]
    lines = setEnvLine(lines, key, value)
    process.env[key] = value
  }
  await writeFile(ENV_PATH, `${lines.join('\n').trimEnd()}\n`)
  config = { ...config, ...changes }
  return config
}
