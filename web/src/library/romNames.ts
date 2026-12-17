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
