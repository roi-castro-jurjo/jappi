import sharp from 'sharp'

const SOURCE = 'build/logo.png'
const OUTPUT = 'build/icon.png'
const ICON_SIZE = 1024
const ICON_MARGIN = 64
const BACKGROUND_THRESHOLD = 240
const OUTLINE_THRESHOLD = 80
const CHANNELS = 4

function isBackground(data, pixel) {
  const offset = pixel * CHANNELS
  return data[offset + 3] === 0 || [0, 1, 2].every((channel) => data[offset + channel] >= BACKGROUND_THRESHOLD)
}

function isOutline(data, pixel) {
  const offset = pixel * CHANNELS
  return data[offset + 3] > 0 && [0, 1, 2].every((channel) => data[offset + channel] <= OUTLINE_THRESHOLD)
}

function neighbours(pixel, width, height) {
  const x = pixel % width
  const result = []
  if (x > 0) result.push(pixel - 1)
  if (x < width - 1) result.push(pixel + 1)
  if (pixel >= width) result.push(pixel - width)
  if (pixel < width * (height - 1)) result.push(pixel + width)
  return result
}

function backgroundRegion(data, width, height, start, visited) {
  const region = []
  const border = new Set()
  const pending = [start]
  while (pending.length > 0) {
    const pixel = pending.pop()
    if (visited[pixel]) continue
    if (!isBackground(data, pixel)) {
      border.add(pixel)
      continue
    }
    visited[pixel] = 1
    region.push(pixel)
    pending.push(...neighbours(pixel, width, height))
  }
  return { region, border }
}

function touchesEdge(region, width, height) {
  return region.some((pixel) => {
    const x = pixel % width
    return x === 0 || x === width - 1 || pixel < width || pixel >= width * (height - 1)
  })
}

function clearBackground(data, width, height) {
  const visited = new Uint8Array(width * height)
  for (let pixel = 0; pixel < width * height; pixel++) {
    if (visited[pixel] || !isBackground(data, pixel)) continue
    const { region, border } = backgroundRegion(data, width, height, pixel, visited)
    const enclosedByOutline = [...border].every((neighbour) => isOutline(data, neighbour))
    if (!touchesEdge(region, width, height) && !enclosedByOutline) continue
    for (const cleared of region) data[cleared * CHANNELS + 3] = 0
  }
}

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
clearBackground(data, info.width, info.height)

const logo = await sharp(data, { raw: { width: info.width, height: info.height, channels: CHANNELS } })
  .trim()
  .png()
  .toBuffer({ resolveWithObject: true })

const available = ICON_SIZE - ICON_MARGIN * 2
const scale = Math.floor(Math.min(available / logo.info.width, available / logo.info.height))
const scaled = await sharp(logo.data)
  .resize(logo.info.width * scale, logo.info.height * scale, { kernel: 'nearest' })
  .toBuffer()

await sharp({
  create: { width: ICON_SIZE, height: ICON_SIZE, channels: CHANNELS, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .composite([{ input: scaled, gravity: 'center' }])
  .png()
  .toFile(OUTPUT)

console.log(`${OUTPUT} generated from ${SOURCE} at ${scale}x`)
