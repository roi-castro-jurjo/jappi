export const ROM_EXTENSION = /\.(nds|zip|7z)$/i

export function romTitle(fileName: string): string {
  return fileName.replace(ROM_EXTENSION, '')
}

export function romDisplayName(fileName: string, nicknames: Record<string, string>): string {
  return nicknames[fileName] ?? romTitle(fileName)
}
