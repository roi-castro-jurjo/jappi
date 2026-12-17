export const ROM_EXTENSION = /\.(nds|zip|7z)$/i

export function romTitle(fileName: string): string {
  return fileName.replace(ROM_EXTENSION, '')
}
