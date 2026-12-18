import { useEffect, useRef, useState } from 'react'
import { formatSavedAt } from '../history/format'
import { useI18n } from '../i18n/useI18n'
import {
  defaultSlotName,
  deleteSaveSlot,
  loadSaveSlots,
  SAVE_SLOT_COUNT,
  storeSaveSlot,
  type SaveSlot,
} from '../storage/saveStates'
import { deleteDiskSaveState, pushSaveState } from '../storage/saveSync'
import { useObjectUrl } from './useObjectUrl'
import './library.css'
import { CloseButton } from '../ui/CloseButton'
import { PixelIcon } from '../ui/PixelIcon'

type PendingAction = { slot: number; kind: 'overwrite' | 'delete' } | null

interface SaveStatesDialogProps {
  rom: string
  thumbnail: Blob | null
  captureState: () => Uint8Array
  onLoadState: (state: Uint8Array, name: string) => void
  onSlotsChanged: () => void
  onClose: () => void
}

export function SaveStatesDialog({
  rom,
  thumbnail,
  captureState,
  onLoadState,
  onSlotsChanged,
  onClose,
}: SaveStatesDialogProps) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const [slots, setSlots] = useState<(SaveSlot | null)[]>(Array(SAVE_SLOT_COUNT).fill(null))
  const [pending, setPending] = useState<PendingAction>(null)

  useEffect(() => {
    dialog.current?.showModal()
    void loadSaveSlots(rom).then(setSlots)
  }, [rom])

  async function persist(slot: SaveSlot) {
    await storeSaveSlot(rom, slot)
    void pushSaveState(rom, slot).catch(() => undefined)
    setSlots((current) => current.map((existing, index) => (index === slot.slot - 1 ? slot : existing)))
    onSlotsChanged()
  }

  async function saveInto(slot: number) {
    const existing = slots[slot - 1]
    if (existing && pending?.slot !== slot) return setPending({ slot, kind: 'overwrite' })
    setPending(null)
    await persist({
      slot,
      name: existing?.name ?? defaultSlotName(slot),
      savedAt: Date.now(),
      state: captureState(),
      thumbnail,
    })
  }

  async function remove(slot: number) {
    if (pending?.slot !== slot || pending.kind !== 'delete') return setPending({ slot, kind: 'delete' })
    setPending(null)
    await deleteSaveSlot(rom, slot)
    void deleteDiskSaveState(rom, slot).catch(() => undefined)
    setSlots((current) => current.map((existing, index) => (index === slot - 1 ? null : existing)))
    onSlotsChanged()
  }

  function load(slot: SaveSlot) {
    onLoadState(slot.state, slot.name)
    dialog.current?.close()
  }

  return (
    <dialog ref={dialog} className="app-dialog save-states-dialog" onClose={onClose}>
      <CloseButton className="dialog-close" onClick={() => dialog.current?.close()} />
      <div className="dialog-body">
        <h2>{t.library.saveStates.title}</h2>
        <p className="muted">{t.library.saveStates.intro}</p>
        <ol className="save-slots">
          {slots.map((slot, index) => (
            <SlotRow
              key={index}
              number={index + 1}
              slot={slot}
              pending={pending?.slot === index + 1 ? pending.kind : null}
              onSave={() => void saveInto(index + 1)}
              onLoad={() => slot && load(slot)}
              onDelete={() => void remove(index + 1)}
              onRename={(name) => slot && void persist({ ...slot, name })}
            />
          ))}
        </ol>
      </div>
    </dialog>
  )
}

interface SlotRowProps {
  number: number
  slot: SaveSlot | null
  pending: 'overwrite' | 'delete' | null
  onSave: () => void
  onLoad: () => void
  onDelete: () => void
  onRename: (name: string) => void
}

function SlotRow({ number, slot, pending, onSave, onLoad, onDelete, onRename }: SlotRowProps) {
  const { t } = useI18n()
  const thumbnailUrl = useObjectUrl(slot?.thumbnail ?? null)
  const [draftName, setDraftName] = useState<string | null>(null)

  function commitName() {
    const name = draftName?.trim()
    if (name && name !== slot?.name) onRename(name)
    setDraftName(null)
  }

  return (
    <li className={slot ? 'save-slot' : 'save-slot empty'}>
      <div className="save-slot-thumbnail">
        {thumbnailUrl ? <img src={thumbnailUrl} alt="" /> : <span>{number}</span>}
      </div>
      <div className="save-slot-info">
        {slot && draftName !== null ? (
          <input
            autoFocus
            value={draftName}
            maxLength={60}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitName()
              if (e.key === 'Escape') {
                e.preventDefault()
                setDraftName(null)
              }
            }}
          />
        ) : (
          <strong>
            {slot ? slot.name : t.library.saveStates.emptySlot(number)}
            {slot && (
              <button
                className="mini-button small rename"
                title={t.library.saveStates.rename}
                aria-label={t.library.saveStates.rename}
                onClick={() => setDraftName(slot.name)}
              >
                <PixelIcon name="pencil" />
              </button>
            )}
          </strong>
        )}
        <span className="muted">{slot ? (slot.savedAt ? formatSavedAt(slot.savedAt) : t.library.savedEarlier) : '—'}</span>
      </div>
      <div className="save-slot-actions">
        <button className={pending === 'overwrite' ? 'button danger' : 'button success'} onClick={onSave}>
          {pending === 'overwrite' ? t.library.saveStates.confirmOverwrite : t.library.saveStates.saveHere}
        </button>
        {slot && (
          <>
            <button className="button" onClick={onLoad}>
              {t.library.load}
            </button>
            <button className="button danger" onClick={onDelete}>
              {pending === 'delete' ? t.library.saveStates.confirmDelete : t.library.saveStates.delete}
            </button>
          </>
        )}
      </div>
    </li>
  )
}
