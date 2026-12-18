import { AppError, serverError } from '../i18n/errors'
import type { RomCatalog } from '../library/romCatalog'

export interface LibraryData {
  version: 1
  updatedAt: number
  nicknames: Record<string, string>
  playedAt: Record<string, number>
  playtime: Record<string, number>
  catalog: RomCatalog
}

export interface SavedLibraryData {
  file: string
  data: LibraryData | null
}

const LIBRARY_URL = '/api/roms/library'

export async function fetchLibraryData(): Promise<SavedLibraryData> {
  const response = await fetch(LIBRARY_URL)
  if (!response.ok) throw await serverError(response)
  return response.json()
}

export async function saveLibraryData(data: LibraryData): Promise<SavedLibraryData> {
  const response = await fetch(LIBRARY_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw await serverError(response)
  return response.json()
}

export async function readLibraryFile(file: File): Promise<LibraryData> {
  try {
    return JSON.parse(await file.text()) as LibraryData
  } catch {
    throw new AppError('invalid-library-data')
  }
}

export function downloadLibraryData(data: LibraryData) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `jappi-library-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}
