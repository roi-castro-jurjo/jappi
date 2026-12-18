const DATABASE = '/data/saves'
const STORE = 'FILE_DATA'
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

async function hashOf(contents: Uint8Array): Promise<string> {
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
