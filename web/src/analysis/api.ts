import { readServerError } from '../i18n/serverErrors'
import { getLanguage } from '../i18n/store'
import type { AnalyzeResponse } from './types'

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

export async function requestScreenAnalysis(framePng: Blob, upscaleFactor: number): Promise<AnalyzeResponse> {
  const image = await toBase64(await upscalePixelated(framePng, upscaleFactor))
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, language: getLanguage() }),
  })
  if (!response.ok) throw new Error(await readServerError(response))
  return response.json()
}
