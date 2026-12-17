import { useState } from 'react'
import { loadRomPlayedAt, recordRomPlayed } from '../settings/localSettings'
import { listRomFolder, moveBrowserRomsToFolder, uploadRom, type RomFolder } from '../storage/romLibrary'
import { countSaveSlotsByRom } from '../storage/saveStates'

const SERVER_RETRY_MS = 2_000

export interface GameLibrary {
  folder: RomFolder | null
  error: string | null
  playedAt: Record<string, number>
  slotCounts: Map<string, number>
  load: () => Promise<RomFolder>
  upload: (rom: File) => Promise<void>
  markPlayed: (name: string) => void
  refreshSlotCounts: () => Promise<void>
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export function useGameLibrary(): GameLibrary {
  const [folder, setFolder] = useState<RomFolder | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playedAt, setPlayedAt] = useState(loadRomPlayedAt)
  const [slotCounts, setSlotCounts] = useState(new Map<string, number>())

  async function refreshSlotCounts() {
    setSlotCounts(await countSaveSlotsByRom())
  }

  async function readFolder(): Promise<RomFolder> {
    const current = await listRomFolder()
    setFolder(current)
    setError(null)
    return current
  }

  async function load(): Promise<RomFolder> {
    void refreshSlotCounts()
    for (;;) {
      try {
        await moveBrowserRomsToFolder()
        return await readFolder()
      } catch {
        setError('Esperando al servidor de Jappi…')
        await wait(SERVER_RETRY_MS)
      }
    }
  }

  async function upload(rom: File) {
    await uploadRom(rom, rom.name)
    await readFolder()
  }

  function markPlayed(name: string) {
    recordRomPlayed(name)
    setPlayedAt(loadRomPlayedAt())
  }

  return { folder, error, playedAt, slotCounts, load, upload, markPlayed, refreshSlotCounts }
}
