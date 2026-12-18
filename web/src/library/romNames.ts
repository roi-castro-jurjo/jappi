import type { BannerLanguage, RomFile } from '../storage/romLibrary'

export const ROM_EXTENSION = /\.(nds|zip|7z)$/i

export function romTitle(fileName: string): string {
  return fileName.replace(ROM_EXTENSION, '')
}

export function romDisplayName(fileName: string, nicknames: Record<string, string>): string {
  return nicknames[fileName] ?? romTitle(fileName)
}

const BYTES_PER_MEGABYTE = 1024 * 1024

export function formatOf(fileName: string): string {
  return fileName.match(ROM_EXTENSION)?.[1].toUpperCase() ?? ''
}

export function megabytes(bytes: number): string {
  return (bytes / BYTES_PER_MEGABYTE).toFixed(0)
}

export interface BannerTitle {
  title: string
  publisher: string | null
}

function parseBannerTitle(text: string): BannerTitle {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length < 2) return { title: lines[0] ?? text, publisher: null }
  return { title: lines.slice(0, -1).join(' '), publisher: lines[lines.length - 1] }
}

export function bannerTitle(rom: RomFile, language: BannerLanguage = 'ja'): BannerTitle | null {
  const text = rom.banner?.titles[language]
  return text ? parseBannerTitle(text) : null
}
