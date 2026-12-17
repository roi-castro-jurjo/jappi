import { getRecord, listKeys, putRecord } from './database'

export function storeRom(rom: File): Promise<void> {
  return putRecord('roms', rom.name, rom)
}

export async function loadRom(name: string): Promise<File | null> {
  const blob = await getRecord<Blob>('roms', name)
  return blob ? new File([blob], name) : null
}

export async function listRomNames(): Promise<string[]> {
  return (await listKeys('roms')).sort((a, b) => a.localeCompare(b))
}
