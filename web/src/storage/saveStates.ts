import { getRecord, putRecord } from './database'

function saveStateKey(romName: string, slot: number): string {
  return `${romName}#${slot}`
}

export function storeSaveState(romName: string, slot: number, state: Uint8Array): Promise<void> {
  return putRecord('saveStates', saveStateKey(romName, slot), state)
}

export async function loadSaveState(romName: string, slot: number): Promise<Uint8Array | null> {
  return (await getRecord<Uint8Array>('saveStates', saveStateKey(romName, slot))) ?? null
}
