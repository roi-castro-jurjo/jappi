import type { DsCore } from '../emulator/ds'
import { deleteDiskSave, listDiskSaves, readDiskSave, writeDiskSave, type DiskSave } from './diskSaves'
import { hashOf, inGameSaveName, readInGameSave, writeInGameSave } from './inGameSaves'
import { loadAllSaveSlots, storeSaveSlot, type SaveSlot } from './saveStates'

const SYNCED_KEY = 'jappi.syncedSaves'
const STATES_FOLDER = 'states'
const SAME_TIME_TOLERANCE_MS = 2_000

interface StateMetadata {
  name: string
  savedAt: number | null
  thumbnail: string | null
}

function loadSynced(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(SYNCED_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function markSynced(path: string, hash: string) {
  try {
    localStorage.setItem(SYNCED_KEY, JSON.stringify({ ...loadSynced(), [path]: hash }))
  } catch {
    return
  }
}

function inGameSavePath(romName: string, core: DsCore): string {
  return `${core}/${inGameSaveName(romName)}.sav`
}

function conflictPath(romName: string, core: DsCore, at: number): string {
  const stamp = new Date(at).toISOString().slice(0, 19).replace(/[T:]/g, '-')
  return `${core}/${inGameSaveName(romName)} (conflict ${stamp}).sav`
}

export async function syncInGameSave(romName: string, core: DsCore): Promise<void> {
  const path = inGameSavePath(romName, core)
  const [{ files }, local] = await Promise.all([listDiskSaves(), readInGameSave(romName, core)])
  const disk = files.find((file) => file.path === path)
  const localHash = local ? await hashOf(local.contents) : null
  const synced = loadSynced()[path]

  if (!local && !disk) return
  if (local && localHash === disk?.hash) return markSynced(path, localHash!)

  const pull = async () => {
    const contents = await readDiskSave(path)
    await writeInGameSave(romName, core, contents, disk!.modifiedAt)
    markSynced(path, disk!.hash!)
  }
  const push = async () => {
    await writeDiskSave(path, local!.contents, local!.changedAt)
    markSynced(path, localHash!)
  }

  if (!disk) return push()
  if (!local || localHash === synced) return pull()
  if (disk.hash === synced) return push()
  if (local.changedAt >= disk.modifiedAt) return push()
  await writeDiskSave(conflictPath(romName, core, local.changedAt), local.contents, local.changedAt)
  await pull()
}

export async function pushInGameSave(romName: string, core: DsCore): Promise<void> {
  const local = await readInGameSave(romName, core)
  if (!local) return
  const path = inGameSavePath(romName, core)
  const hash = await hashOf(local.contents)
  if (loadSynced()[path] === hash) return
  await writeDiskSave(path, local.contents, local.changedAt)
  markSynced(path, hash)
}

function statePath(romName: string, slot: number, extension: 'state' | 'json'): string {
  return `${STATES_FOLDER}/${romName}#${slot}.${extension}`
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function pushSaveState(romName: string, slot: SaveSlot): Promise<void> {
  const savedAt = slot.savedAt ?? Date.now()
  const metadata: StateMetadata = {
    name: slot.name,
    savedAt: slot.savedAt,
    thumbnail: slot.thumbnail ? await blobToDataUrl(slot.thumbnail) : null,
  }
  await writeDiskSave(statePath(romName, slot.slot, 'state'), new Uint8Array(slot.state), savedAt)
  await writeDiskSave(statePath(romName, slot.slot, 'json'), JSON.stringify(metadata), savedAt)
}

export async function deleteDiskSaveState(romName: string, slot: number): Promise<void> {
  await Promise.all([
    deleteDiskSave(statePath(romName, slot, 'state')),
    deleteDiskSave(statePath(romName, slot, 'json')),
  ])
}

async function pullSaveState(romName: string, slot: number): Promise<void> {
  const [state, metadataBytes] = await Promise.all([
    readDiskSave(statePath(romName, slot, 'state')),
    readDiskSave(statePath(romName, slot, 'json')),
  ])
  const metadata: StateMetadata = JSON.parse(new TextDecoder().decode(metadataBytes))
  const thumbnail = metadata.thumbnail ? await (await fetch(metadata.thumbnail)).blob() : null
  await storeSaveSlot(romName, { slot, name: metadata.name, savedAt: metadata.savedAt, state, thumbnail })
}

function diskStates(files: DiskSave[]): Map<string, DiskSave> {
  const pattern = new RegExp(`^${STATES_FOLDER}/(.+#\\d+)\\.json$`)
  const hasState = new Set(files.map((file) => file.path))
  return new Map(
    files.flatMap((file) => {
      const key = pattern.exec(file.path)?.[1]
      return key && hasState.has(`${STATES_FOLDER}/${key}.state`) ? [[key, file]] : []
    }),
  )
}

function splitKey(key: string): { romName: string; slot: number } {
  const separator = key.lastIndexOf('#')
  return { romName: key.slice(0, separator), slot: Number(key.slice(separator + 1)) }
}

export async function syncSaveStates(): Promise<string> {
  const [{ directory, files }, localSlots] = await Promise.all([listDiskSaves(), loadAllSaveSlots()])
  const onDisk = diskStates(files)
  const keys = new Set([...localSlots.keys(), ...onDisk.keys()])
  for (const key of keys) {
    const { romName, slot } = splitKey(key)
    const local = localSlots.get(key)
    const disk = onDisk.get(key)
    const localTime = local ? (local.savedAt ?? 0) : null
    if (local && (!disk || localTime! > disk.modifiedAt + SAME_TIME_TOLERANCE_MS)) await pushSaveState(romName, local)
    else if (disk && (!local || disk.modifiedAt > localTime! + SAME_TIME_TOLERANCE_MS))
      await pullSaveState(romName, slot)
  }
  return directory
}
