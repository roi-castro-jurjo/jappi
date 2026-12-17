import { messages } from '../i18n/store'
import { deleteRecord, getRecord, listKeys, putRecord } from './database'

export const SAVE_SLOT_COUNT = 5

export interface SaveSlot {
  slot: number
  name: string
  savedAt: number | null
  state: Uint8Array
  thumbnail: Blob | null
}

type StoredSlot = Omit<SaveSlot, 'slot'> | Uint8Array

const SLOT_NUMBERS = Array.from({ length: SAVE_SLOT_COUNT }, (_, index) => index + 1)

function saveStateKey(romName: string, slot: number): string {
  return `${romName}#${slot}`
}

function romOfKey(key: string): string {
  return key.slice(0, key.lastIndexOf('#'))
}

export function defaultSlotName(slot: number): string {
  return messages().library.saveStates.defaultName(slot)
}

function fromStored(slot: number, stored: StoredSlot): SaveSlot {
  if (stored instanceof Uint8Array) {
    return { slot, name: defaultSlotName(slot), savedAt: null, state: stored, thumbnail: null }
  }
  return { slot, ...stored }
}

export async function loadSaveSlots(romName: string): Promise<(SaveSlot | null)[]> {
  return Promise.all(
    SLOT_NUMBERS.map(async (slot) => {
      const stored = await getRecord<StoredSlot>('saveStates', saveStateKey(romName, slot))
      return stored ? fromStored(slot, stored) : null
    }),
  )
}

export function storeSaveSlot(romName: string, { slot, ...stored }: SaveSlot): Promise<void> {
  return putRecord('saveStates', saveStateKey(romName, slot), stored)
}

export function deleteSaveSlot(romName: string, slot: number): Promise<void> {
  return deleteRecord('saveStates', saveStateKey(romName, slot))
}

export async function countSaveSlotsByRom(): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  for (const key of await listKeys('saveStates')) {
    const rom = romOfKey(key)
    counts.set(rom, (counts.get(rom) ?? 0) + 1)
  }
  return counts
}
