import type { DsCore } from '../emulator/ds'

const DATABASE = '/data/saves'
const DATABASE_VERSION = 21
const STORE = 'FILE_DATA'
const TIMESTAMP_INDEX = 'timestamp'
const DIRECTORY_MODE = 0o40777
const FILE_MODE = 0o100666

const CORE_SAVE_FILES: Record<DsCore, { folder: string; extension: string }> = {
  melonds: { folder: 'melonDS', extension: 'sav' },
  desmume: { folder: 'DeSmuME', extension: 'dsv' },
}
const TRACKING_KEY = 'jappi.inGameSaves'
const EMULATOR_INVALID_CHARACTERS = /[#<$+%>!`&*'|{}/\\?"=@:^\r\n]/g

interface StoredFile {
  timestamp: Date
  contents?: Uint8Array
}

interface SaveFile {
  timestamp: Date
  contents: Uint8Array
}

interface TrackedSave {
  hash: string
  changedAt: number
}

function baseName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '')
}

export function inGameSaveName(romName: string): string {
  return baseName(romName.replace(EMULATOR_INVALID_CHARACTERS, '').trim())
}

function request<T>(query: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    query.onsuccess = () => resolve(query.result)
    query.onerror = () => reject(query.error)
  })
}

async function readSaveFiles(): Promise<Map<string, SaveFile>> {
  const databases = await indexedDB.databases()
  if (!databases.some((database) => database.name === DATABASE)) return new Map()
  const database = await request(indexedDB.open(DATABASE))
  try {
    if (!database.objectStoreNames.contains(STORE)) return new Map()
    const store = database.transaction(STORE).objectStore(STORE)
    const [keys, files] = await Promise.all([
      request(store.getAllKeys()),
      request(store.getAll() as IDBRequest<StoredFile[]>),
    ])
    return new Map(
      keys.flatMap((key, index) => {
        const file = files[index]
        if (typeof key !== 'string' || !file.contents?.length) return []
        return [[baseName(key.split('/').pop() ?? ''), { timestamp: file.timestamp, contents: file.contents }]]
      }),
    )
  } finally {
    database.close()
  }
}

export interface InGameSave {
  contents: Uint8Array
  changedAt: number
}

function openForWriting(): Promise<IDBDatabase> {
  const opening = indexedDB.open(DATABASE, DATABASE_VERSION)
  opening.onupgradeneeded = () => {
    const store = opening.result.objectStoreNames.contains(STORE)
      ? opening.transaction!.objectStore(STORE)
      : opening.result.createObjectStore(STORE)
    if (!store.indexNames.contains(TIMESTAMP_INDEX))
      store.createIndex(TIMESTAMP_INDEX, TIMESTAMP_INDEX, { unique: false })
  }
  return request(opening)
}

function savePath(romName: string, core: DsCore): { folder: string; file: string } {
  const { folder: coreFolder, extension } = CORE_SAVE_FILES[core]
  const folder = `${DATABASE}/${coreFolder}`
  return { folder, file: `${folder}/${inGameSaveName(romName)}.${extension}` }
}

export async function readInGameSave(romName: string, core: DsCore): Promise<InGameSave | null> {
  const databases = await indexedDB.databases()
  if (!databases.some((database) => database.name === DATABASE)) return null
  const database = await request(indexedDB.open(DATABASE))
  try {
    if (!database.objectStoreNames.contains(STORE)) return null
    const store = database.transaction(STORE).objectStore(STORE)
    const file = (await request(store.get(savePath(romName, core).file))) as StoredFile | undefined
    if (!file?.contents?.length) return null
    const hash = await hashOf(file.contents)
    const tracked = loadTracked()[inGameSaveName(romName)]
    return { contents: file.contents, changedAt: tracked?.hash === hash ? tracked.changedAt : file.timestamp.getTime() }
  } finally {
    database.close()
  }
}

export async function writeInGameSave(romName: string, core: DsCore, contents: Uint8Array, changedAt: number) {
  const { folder, file } = savePath(romName, core)
  const database = await openForWriting()
  try {
    const transaction = database.transaction(STORE, 'readwrite')
    const store = transaction.objectStore(STORE)
    const timestamp = new Date(changedAt)
    store.put({ timestamp, mode: DIRECTORY_MODE }, folder)
    store.put({ timestamp, mode: FILE_MODE, contents }, file)
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  } finally {
    database.close()
  }
  const tracked = loadTracked()
  tracked[inGameSaveName(romName)] = { hash: await hashOf(contents), changedAt }
  storeTracked(tracked)
}

export async function hashOf(contents: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-1', new Uint8Array(contents))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function loadTracked(): Record<string, TrackedSave> {
  try {
    return JSON.parse(localStorage.getItem(TRACKING_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function storeTracked(tracked: Record<string, TrackedSave>) {
  try {
    localStorage.setItem(TRACKING_KEY, JSON.stringify(tracked))
  } catch {
    return
  }
}

export async function loadInGameSaveTimes(): Promise<Map<string, number>> {
  const files = await readSaveFiles()
  const tracked = loadTracked()
  const times = new Map<string, number>()
  for (const [name, file] of files) {
    const hash = await hashOf(file.contents)
    if (tracked[name]?.hash !== hash) tracked[name] = { hash, changedAt: file.timestamp.getTime() }
    times.set(name, tracked[name].changedAt)
  }
  storeTracked(tracked)
  return times
}
