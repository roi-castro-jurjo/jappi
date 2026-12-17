import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { messages } from '../i18n/store'
import { loadRomPlayedAt, recordRomPlayed } from '../settings/localSettings'
import { listRomFolder, type RomFolder } from '../storage/romLibrary'
import { countSaveSlotsByRom } from '../storage/saveStates'

const SERVER_RETRY_MS = 2_000

export interface GameLibrary {
  folder: RomFolder | null
  error: string | null
  playedAt: Record<string, number>
  slotCounts: Map<string, number>
  load: () => Promise<RomFolder>
  refresh: () => Promise<void>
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
        return await readFolder()
      } catch {
        setError(messages().library.waitingForServer)
        await wait(SERVER_RETRY_MS)
      }
    }
  }

  async function refresh() {
    await Promise.all([readFolder().catch((e: unknown) => setError(errorText(e))), refreshSlotCounts()])
  }

  function markPlayed(name: string) {
    recordRomPlayed(name)
    setPlayedAt(loadRomPlayedAt())
  }

  return { folder, error, playedAt, slotCounts, load, refresh, markPlayed, refreshSlotCounts }
}
