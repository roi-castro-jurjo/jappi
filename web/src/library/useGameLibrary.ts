import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { messages } from '../i18n/store'
import {
  loadLibraryUpdatedAt,
  loadRomNicknames,
  loadRomPlayedAt,
  loadRomPlaytime,
  recordRomPlayed,
  storeLibraryUpdatedAt,
  storeRomNickname,
  storeRomNicknames,
  storeRomPlayedAt,
  storeRomPlaytime,
} from '../settings/localSettings'
import {
  downloadLibraryData,
  fetchLibraryData,
  readLibraryFile,
  saveLibraryData,
  type LibraryData,
} from '../storage/libraryData'
import { listRomFolder, type RomFolder } from '../storage/romLibrary'
import { loadInGameSaveTimes } from '../storage/inGameSaves'
import { syncSaveStates } from '../storage/saveSync'
import { summarizeSaveSlotsByRom, type RomSaveSummary } from '../storage/saveStates'
import { mergePlaytime } from './playtime'
import { loadRomCatalog, storeRomCatalog, type RomCatalog } from './romCatalog'
import { romTitle } from './romNames'

const SERVER_RETRY_MS = 2_000

export interface GameLibrary {
  folder: RomFolder | null
  error: string | null
  playedAt: Record<string, number>
  playtime: Record<string, number>
  nicknames: Record<string, string>
  catalog: RomCatalog
  libraryFile: string | null
  savesDirectory: string | null
  saves: Map<string, RomSaveSummary>
  inGameSaves: Map<string, number>
  load: () => Promise<RomFolder>
  refresh: () => Promise<void>
  markPlayed: (name: string) => void
  addPlaytime: (name: string, seconds: number) => void
  rename: (name: string, nickname: string) => void
  changeCatalog: (change: (catalog: RomCatalog) => RomCatalog) => void
  exportData: () => void
  importData: (file: File) => Promise<void>
  refreshSlotCounts: () => Promise<void>
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

const UNTIMED_LOCAL_CHANGES = 1

function hasUserData({ nicknames, playedAt, playtime, catalog }: LibraryData): boolean {
  return (
    Object.keys(nicknames).length > 0 ||
    Object.keys(playedAt).length > 0 ||
    Object.keys(playtime).length > 0 ||
    Object.keys(catalog.roms).length > 0 ||
    catalog.tags.length > 1
  )
}

function localData(): LibraryData {
  const data: LibraryData = {
    version: 1,
    updatedAt: 0,
    nicknames: loadRomNicknames(),
    playedAt: loadRomPlayedAt(),
    playtime: loadRomPlaytime(),
    catalog: loadRomCatalog(),
  }
  const updatedAt = loadLibraryUpdatedAt() ?? (hasUserData(data) ? UNTIMED_LOCAL_CHANGES : 0)
  return { ...data, updatedAt }
}

export function useGameLibrary(): GameLibrary {
  const [folder, setFolder] = useState<RomFolder | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playedAt, setPlayedAt] = useState(loadRomPlayedAt)
  const [playtime, setPlaytime] = useState(loadRomPlaytime)
  const [nicknames, setNicknames] = useState(loadRomNicknames)
  const [catalog, setCatalog] = useState(loadRomCatalog)
  const [libraryFile, setLibraryFile] = useState<string | null>(null)
  const [savesDirectory, setSavesDirectory] = useState<string | null>(null)
  const [saves, setSaves] = useState(new Map<string, RomSaveSummary>())
  const [inGameSaves, setInGameSaves] = useState(new Map<string, number>())

  async function refreshSlotCounts() {
    const [summaries, inGameTimes] = await Promise.all([
      summarizeSaveSlotsByRom(),
      loadInGameSaveTimes().catch(() => new Map<string, number>()),
    ])
    setSaves(summaries)
    setInGameSaves(inGameTimes)
  }

  async function readFolder(): Promise<RomFolder> {
    const current = await listRomFolder()
    setFolder(current)
    setError(null)
    return current
  }

  function adopt(data: LibraryData) {
    const mergedPlaytime = mergePlaytime(loadRomPlaytime(), data.playtime ?? {})
    storeRomNicknames(data.nicknames)
    storeRomPlayedAt(data.playedAt)
    storeRomPlaytime(mergedPlaytime)
    storeRomCatalog(data.catalog)
    if (data.updatedAt > 0) storeLibraryUpdatedAt(data.updatedAt)
    setNicknames(data.nicknames)
    setPlayedAt(data.playedAt)
    setPlaytime(mergedPlaytime)
    setCatalog(data.catalog)
  }

  function upload(data: LibraryData) {
    saveLibraryData(data).then(
      (saved) => setLibraryFile(saved.file),
      () => undefined,
    )
  }

  function persist() {
    storeLibraryUpdatedAt(Date.now())
    upload(localData())
  }

  async function syncWithServer() {
    const saved = await fetchLibraryData()
    setLibraryFile(saved.file)
    const local = localData()
    if (saved.data && saved.data.updatedAt >= local.updatedAt) adopt(saved.data)
    else upload(local)
  }

  async function load(): Promise<RomFolder> {
    void refreshSlotCounts()
    for (;;) {
      try {
        const current = await readFolder()
        await syncWithServer().catch(() => undefined)
        await syncSaveStates().then(setSavesDirectory, () => undefined)
        void refreshSlotCounts()
        return current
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
    persist()
  }

  function addPlaytime(name: string, seconds: number) {
    const current = loadRomPlaytime()
    const next = { ...current, [name]: (current[name] ?? 0) + seconds }
    storeRomPlaytime(next)
    setPlaytime(next)
    persist()
  }

  function rename(name: string, nickname: string) {
    const trimmed = nickname.trim()
    storeRomNickname(name, trimmed && trimmed !== romTitle(name) ? trimmed : null)
    setNicknames(loadRomNicknames())
    persist()
  }

  function changeCatalog(change: (current: RomCatalog) => RomCatalog) {
    const next = change(catalog)
    storeRomCatalog(next)
    setCatalog(next)
    persist()
  }

  function exportData() {
    downloadLibraryData(localData())
  }

  async function importData(file: File) {
    const imported = await readLibraryFile(file)
    const saved = await saveLibraryData({ ...imported, updatedAt: Date.now() })
    setLibraryFile(saved.file)
    if (saved.data) adopt(saved.data)
  }

  return {
    folder,
    error,
    playedAt,
    playtime,
    nicknames,
    catalog,
    libraryFile,
    savesDirectory,
    saves,
    inGameSaves,
    load,
    refresh,
    markPlayed,
    addPlaytime,
    rename,
    changeCatalog,
    exportData,
    importData,
    refreshSlotCounts,
  }
}
