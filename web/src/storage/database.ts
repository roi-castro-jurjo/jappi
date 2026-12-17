const DATABASE_NAME = 'jappi'
const DATABASE_VERSION = 1

export type StoreName = 'roms' | 'saveStates'

const STORES: StoreName[] = ['roms', 'saveStates']

let connection: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      for (const store of STORES) {
        if (!request.result.objectStoreNames.contains(store)) request.result.createObjectStore(store)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return connection
}

async function runRequest<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  operation: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = operation(database.transaction(store, mode).objectStore(store))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export function getRecord<T>(store: StoreName, key: string): Promise<T | undefined> {
  return runRequest(store, 'readonly', (objectStore) => objectStore.get(key))
}

export async function putRecord(store: StoreName, key: string, value: unknown): Promise<void> {
  await runRequest(store, 'readwrite', (objectStore) => objectStore.put(value, key))
}

export async function listKeys(store: StoreName): Promise<string[]> {
  const keys = await runRequest(store, 'readonly', (objectStore) => objectStore.getAllKeys())
  return keys.map(String)
}
