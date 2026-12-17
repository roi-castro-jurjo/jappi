import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { CAPTURES_DIR } from './paths.ts'

export async function saveCapture(imageHash: string, pngBase64: string) {
  await mkdir(CAPTURES_DIR, { recursive: true })
  await writeFile(path.join(CAPTURES_DIR, `${imageHash.slice(0, 16)}.png`), Buffer.from(pngBase64, 'base64'))
}
