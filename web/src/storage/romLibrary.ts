import { deleteRecord, getRecord, listKeys } from './database'

export interface RomFile {
  name: string
  size: number
  modifiedAt: number
}

export interface RomFolder {
  directory: string
  roms: RomFile[]
}

const CONFLICT = 409

export class RomAlreadyExistsError extends Error {}

function romUrl(name: string): string {
  return `/api/roms/${encodeURIComponent(name)}`
}

export async function listRomFolder(): Promise<RomFolder> {
  const response = await fetch('/api/roms')
  if (!response.ok) throw new Error(`No se pudo leer la carpeta de ROMs (${response.status})`)
  return response.json()
}

export async function loadRom(name: string): Promise<File | null> {
  const response = await fetch(romUrl(name))
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`No se pudo leer ${name} (${response.status})`)
  return new File([await response.blob()], name)
}

export async function uploadRom(rom: Blob, name: string): Promise<void> {
  const response = await fetch(romUrl(name), { method: 'PUT', body: rom })
  if (response.status === CONFLICT) throw new RomAlreadyExistsError(`Ya hay una ROM llamada ${name} en la carpeta`)
  if (!response.ok) throw new Error(`No se pudo copiar ${name} a la carpeta (${response.status})`)
}

export async function moveBrowserRomsToFolder(): Promise<number> {
  const names = await listKeys('roms')
  for (const name of names) {
    const rom = await getRecord<Blob>('roms', name)
    if (!rom) continue
    try {
      await uploadRom(rom, name)
    } catch (error) {
      if (!(error instanceof RomAlreadyExistsError)) throw error
    }
    await deleteRecord('roms', name)
  }
  return names.length
}
