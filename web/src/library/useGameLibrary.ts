import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { messages } from '../i18n/store'
import { loadRomNicknames, loadRomPlayedAt, recordRomPlayed, storeRomNickname } from '../settings/localSettings'
import { listRomFolder, type RomFolder } from '../storage/romLibrary'
import { countSaveSlotsByRom } from '../storage/saveStates'
import { romTitle } from './romNames'

const SERVER_RETRY_MS = 2_000

export interface GameLibrary {
  folder: RomFolder | null
  error: string | null
  playedAt: Record<string, number>
  nicknames: Record<string, string>
  slotCounts: Map<string, number>
  load: () => Promise<RomFolder>
  refresh: () => Promise<void>
  markPlayed: (name: string) => void
  rename: (name: string, nickname: string) => void
  refreshSlotCounts: () => Promise<void>
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export function useGameLibrary(): GameLibrary {
  const [folder, setFolder] = useState<RomFolder | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playedAt, setPlayedAt] = useState(loadRomPlayedAt)
  const [nicknames, setNicknames] = useState(loadRomNicknames)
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

  function rename(name: string, nickname: string) {
    const trimmed = nickname.trim()
    storeRomNickname(name, trimmed && trimmed !== romTitle(name) ? trimmed : null)
    setNicknames(loadRomNicknames())
  }

  return { folder, error, playedAt, nicknames, slotCounts, load, refresh, markPlayed, rename, refreshSlotCounts }
}
