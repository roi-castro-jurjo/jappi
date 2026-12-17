const CHANNEL_TOLERANCE = 16
const MAX_CHANGED_PIXELS_FOR_SAME_SCREEN = 200

export async function readPixels(png: Blob): Promise<ImageData> {
  const bitmap = await createImageBitmap(png)
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  const context = canvas.getContext('2d')!
  context.drawImage(bitmap, 0, 0)
  bitmap.close()
  return context.getImageData(0, 0, canvas.width, canvas.height)
}

function pixelDiffers(a: Uint8ClampedArray, b: Uint8ClampedArray, offset: number): boolean {
  return (
    Math.abs(a[offset] - b[offset]) > CHANNEL_TOLERANCE ||
    Math.abs(a[offset + 1] - b[offset + 1]) > CHANNEL_TOLERANCE ||
    Math.abs(a[offset + 2] - b[offset + 2]) > CHANNEL_TOLERANCE
  )
}

function countChangedPixels(a: ImageData, b: ImageData): number {
  let changed = 0
  for (let offset = 0; offset < a.data.length; offset += 4) {
    if (pixelDiffers(a.data, b.data, offset)) changed++
  }
  return changed
}

export function showsSameScreen(a: ImageData, b: ImageData): boolean {
  if (a.width !== b.width || a.height !== b.height) return false
  return countChangedPixels(a, b) <= MAX_CHANGED_PIXELS_FOR_SAME_SCREEN
}
