import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { loadLogo } from './logo.mjs'

const COLORS = {
  background: '#cfe3f7',
  pattern: '#b5d0ef',
  frame: '#3a4766',
  ring: '#8fb3e0',
  console: '#2f4f8f',
  screen: '#eef5fd',
}

const SIDEBAR = { width: 164, height: 314, logoWidth: 128, logoTop: 34 }
const HEADER = { width: 150, height: 57, logoHeight: 41, margin: 8 }
const DOT_SPACING = 16
const DOT_RADIUS = 2

function dots(width, height) {
  const circles = []
  for (let y = 0; y < height + DOT_SPACING; y += DOT_SPACING / 2) {
    const offset = (y / (DOT_SPACING / 2)) % 2 === 0 ? 0 : DOT_SPACING / 2
    for (let x = offset; x < width + DOT_SPACING; x += DOT_SPACING) {
      circles.push(`<circle cx="${x}" cy="${y}" r="${DOT_RADIUS}" fill="${COLORS.pattern}"/>`)
    }
  }
  return circles.join('')
}

function consoleDrawing(centerX, top) {
  const width = 84
  const left = centerX - width / 2
  const screenWidth = width - 20
  const screenHeight = Math.round((screenWidth * 3) / 4)
  const height = screenHeight * 2 + 30
  const dialogTop = top + 20 + screenHeight * 2 - 22
  const lines = [36, 26]
    .map(
      (lineWidth, index) =>
        `<rect x="${left + 18}" y="${dialogTop + 5 + index * 6}" width="${lineWidth}" height="3" fill="${COLORS.frame}"/>`,
    )
    .join('')
  return `
    <rect x="${left}" y="${top + 4}" width="${width}" height="${height}" rx="12" fill="${COLORS.frame}"/>
    <rect x="${left}" y="${top}" width="${width}" height="${height}" rx="12" fill="${COLORS.console}" stroke="${COLORS.frame}" stroke-width="2"/>
    <rect x="${left + 10}" y="${top + 10}" width="${screenWidth}" height="${screenHeight}" rx="3" fill="${COLORS.screen}" stroke="${COLORS.frame}" stroke-width="2"/>
    <rect x="${left + 10}" y="${top + 20 + screenHeight}" width="${screenWidth}" height="${screenHeight}" rx="3" fill="${COLORS.screen}" stroke="${COLORS.frame}" stroke-width="2"/>
    <rect x="${left + 14}" y="${dialogTop}" width="${screenWidth - 8}" height="18" rx="3" fill="#ffffff" stroke="${COLORS.ring}" stroke-width="2"/>
    ${lines}
  `
}

function sidebarBackground() {
  const { width, height } = SIDEBAR
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <rect width="${width}" height="${height}" fill="${COLORS.background}"/>
      ${dots(width, height)}
      ${consoleDrawing(width / 2, 150)}
      <rect x="${width - 3}" width="3" height="${height}" fill="${COLORS.frame}"/>
      <rect x="${width - 6}" width="3" height="${height}" fill="${COLORS.ring}"/>
    </svg>
  `)
}

async function scaledLogo(resize) {
  const logo = await loadLogo()
  return sharp(logo.data)
    .resize({ ...resize, kernel: 'lanczos3' })
    .png()
    .toBuffer({ resolveWithObject: true })
}

async function sidebar() {
  const logo = await scaledLogo({ width: SIDEBAR.logoWidth })
  return sharp(sidebarBackground())
    .composite([
      { input: logo.data, left: Math.round((SIDEBAR.width - 3 - logo.info.width) / 2), top: SIDEBAR.logoTop },
    ])
    .toBuffer()
}

async function header() {
  const logo = await scaledLogo({ height: HEADER.logoHeight })
  return sharp({ create: { width: HEADER.width, height: HEADER.height, channels: 3, background: COLORS.background } })
    .composite([
      {
        input: logo.data,
        left: HEADER.width - HEADER.margin - logo.info.width,
        top: Math.round((HEADER.height - logo.info.height) / 2),
      },
    ])
    .png()
    .toBuffer()
}

async function bitmap(image) {
  const { data, info } = await sharp(image)
    .flatten({ background: '#ffffff' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const rowSize = Math.ceil((info.width * 3) / 4) * 4
  const pixelBytes = rowSize * info.height
  const file = Buffer.alloc(54 + pixelBytes)
  file.write('BM', 0, 'ascii')
  file.writeUInt32LE(file.length, 2)
  file.writeUInt32LE(54, 10)
  file.writeUInt32LE(40, 14)
  file.writeInt32LE(info.width, 18)
  file.writeInt32LE(info.height, 22)
  file.writeUInt16LE(1, 26)
  file.writeUInt16LE(24, 28)
  file.writeUInt32LE(pixelBytes, 34)
  for (let y = 0; y < info.height; y++) {
    const row = 54 + (info.height - 1 - y) * rowSize
    for (let x = 0; x < info.width; x++) {
      const source = (y * info.width + x) * 3
      file[row + x * 3] = data[source + 2]
      file[row + x * 3 + 1] = data[source + 1]
      file[row + x * 3 + 2] = data[source]
    }
  }
  return file
}

const sidebarBitmap = await bitmap(await sidebar())
await writeFile('build/installerSidebar.bmp', sidebarBitmap)
await writeFile('build/uninstallerSidebar.bmp', sidebarBitmap)
await writeFile('build/installerHeader.bmp', await bitmap(await header()))

console.log('build/installerSidebar.bmp, build/uninstallerSidebar.bmp and build/installerHeader.bmp generated')
