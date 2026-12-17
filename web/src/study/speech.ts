const audioUrls = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export async function isVoiceAvailable(): Promise<boolean> {
  try {
    const response = await fetch('/api/speech/status')
    if (!response.ok) return false
    const { available } = (await response.json()) as { available: boolean }
    return available
  } catch {
    return false
  }
}

async function audioUrlFor(text: string): Promise<string> {
  const cached = audioUrls.get(text)
  if (cached) return cached
  const response = await fetch('/api/speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!response.ok) throw new Error(`No se pudo generar el audio (${response.status})`)
  const url = URL.createObjectURL(await response.blob())
  audioUrls.set(text, url)
  return url
}

export async function speakJapanese(text: string) {
  currentAudio?.pause()
  currentAudio = new Audio(await audioUrlFor(text))
  await currentAudio.play()
}
