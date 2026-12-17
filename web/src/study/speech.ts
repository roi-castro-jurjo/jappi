import { readServerError } from '../i18n/serverErrors'

const audioUrls = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export async function checkVoiceAvailability(): Promise<boolean | null> {
  try {
    const response = await fetch('/api/speech/status')
    if (!response.ok) return null
    const { available } = (await response.json()) as { available: boolean }
    return available
  } catch {
    return null
  }
}

export function forgetSpokenAudio() {
  for (const url of audioUrls.values()) URL.revokeObjectURL(url)
  audioUrls.clear()
}

async function audioUrlFor(text: string): Promise<string> {
  const cached = audioUrls.get(text)
  if (cached) return cached
  const response = await fetch('/api/speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!response.ok) throw new Error(await readServerError(response))
  const url = URL.createObjectURL(await response.blob())
  audioUrls.set(text, url)
  return url
}

export async function speakJapanese(text: string) {
  currentAudio?.pause()
  currentAudio = new Audio(await audioUrlFor(text))
  await currentAudio.play()
}
