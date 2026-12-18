import { serverError } from '../i18n/errors'

export interface DiskSave {
  path: string
  size: number
  modifiedAt: number
  hash: string | null
}

export interface DiskSaveFolder {
  directory: string
  files: DiskSave[]
}

const SAVES_URL = '/api/saves'

function fileUrl(path: string, params: Record<string, string> = {}): string {
  return `${SAVES_URL}/file?${new URLSearchParams({ path, ...params })}`
}

export async function listDiskSaves(): Promise<DiskSaveFolder> {
  const response = await fetch(SAVES_URL)
  if (!response.ok) throw await serverError(response)
  return response.json()
}

export async function readDiskSave(path: string): Promise<Uint8Array> {
  const response = await fetch(fileUrl(path))
  if (!response.ok) throw await serverError(response)
  return new Uint8Array(await response.arrayBuffer())
}

export async function writeDiskSave(path: string, contents: Uint8Array | string, modifiedAt: number): Promise<void> {
  const response = await fetch(fileUrl(path, { modifiedAt: String(Math.round(modifiedAt)) }), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: typeof contents === 'string' ? contents : new Uint8Array(contents),
  })
  if (!response.ok) throw await serverError(response)
}

export async function deleteDiskSave(path: string): Promise<void> {
  const response = await fetch(fileUrl(path), { method: 'DELETE' })
  if (!response.ok) throw await serverError(response)
}
