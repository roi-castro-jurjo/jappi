import { serverError } from '../i18n/errors'

export interface RomFile {
  name: string
  path: string
  size: number
  modifiedAt: number
}

export interface RomFolder {
  directory: string
  roms: RomFile[]
}

function romUrl(name: string): string {
  return `/api/roms/${encodeURIComponent(name)}`
}

export async function listRomFolder(): Promise<RomFolder> {
  const response = await fetch('/api/roms')
  if (!response.ok) throw await serverError(response)
  return response.json()
}

export async function loadRom(name: string): Promise<File | null> {
  const response = await fetch(romUrl(name))
  if (response.status === 404) return null
  if (!response.ok) throw await serverError(response)
  return new File([await response.blob()], name)
}

export async function openRomFolder(): Promise<void> {
  const response = await fetch('/api/roms/open-folder', { method: 'POST' })
  if (!response.ok) throw await serverError(response)
}
