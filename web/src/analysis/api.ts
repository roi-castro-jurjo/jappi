import type { AnalyzeResponse } from './types'

const UPSCALE_FACTOR = 4

async function upscalePixelated(png: Blob, factor: number): Promise<Blob> {
  const frame = await createImageBitmap(png)
  const canvas = new OffscreenCanvas(frame.width * factor, frame.height * factor)
  const context = canvas.getContext('2d')!
  context.imageSmoothingEnabled = false
  context.drawImage(frame, 0, 0, canvas.width, canvas.height)
  frame.close()
  return canvas.convertToBlob({ type: 'image/png' })
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function requestScreenAnalysis(framePng: Blob): Promise<AnalyzeResponse> {
  const image = await toBase64(await upscalePixelated(framePng, UPSCALE_FACTOR))
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image }),
  })
  const body = await response.json().catch(() => ({ error: 'El servidor no responde' }))
  if (!response.ok) throw new Error(body.error ?? `Error ${response.status}`)
  return body as AnalyzeResponse
}
