import sharp from 'sharp'
import { LOGO_SOURCE, loadLogo } from './logo.mjs'

const OUTPUT = 'build/icon.png'
const ICON_SIZE = 1024
const ICON_MARGIN = 64
const CHANNELS = 4

const logo = await loadLogo()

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

console.log(`${OUTPUT} generated from ${LOGO_SOURCE} at ${scale}x`)
