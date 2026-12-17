import { errorFromBody, serverError, type ServerErrorBody } from '../i18n/errors'

export interface ModelOption {
  id: string
  price: { input: number; output: number }
}

export interface ServerSettings {
  apiKey: string | null
  model: string
  effort: string
  voicevoxSpeaker: string
  models: ModelOption[]
  efforts: string[]
  settingsFile: string
}

export interface ServerSettingsChanges {
  anthropicApiKey?: string
  model?: string
  effort?: string
  voicevoxSpeaker?: string
}

export type ApiKeyCheck = { ok: true; model: string } | { ok: false; error: unknown }

export interface Voice {
  id: string
  name: string
}

interface ApiKeyCheckResponse extends ServerErrorBody {
  ok: boolean
  model?: string
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw await serverError(response)
  return response.json()
}

function sendJson(url: string, method: string, body: unknown): Promise<Response> {
  return fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
}

export async function fetchServerSettings(): Promise<ServerSettings> {
  return readJson(await fetch('/api/settings'))
}

export async function saveServerSettings(changes: ServerSettingsChanges): Promise<ServerSettings> {
  return readJson(await sendJson('/api/settings', 'PUT', changes))
}

export async function checkApiKey(apiKey: string): Promise<ApiKeyCheck> {
  const result = await readJson<ApiKeyCheckResponse>(await sendJson('/api/settings/check-api-key', 'POST', { apiKey }))
  if (result.ok) return { ok: true, model: result.model ?? '' }
  return { ok: false, error: errorFromBody(result, 200) }
}

export async function fetchVoices(): Promise<Voice[]> {
  const { voices } = await readJson<{ voices: Voice[] }>(await fetch('/api/settings/voices'))
  return voices
}
