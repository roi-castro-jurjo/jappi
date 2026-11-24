import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const CAPTURES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'captures')

export async function saveCapture(imageHash: string, pngBase64: string) {
  await mkdir(CAPTURES_DIR, { recursive: true })
  await writeFile(path.join(CAPTURES_DIR, `${imageHash.slice(0, 16)}.png`), Buffer.from(pngBase64, 'base64'))
}
