import { useCallback, useState, type ReactNode } from 'react'
import { DictionaryContext, type DictionaryTarget, type OpenDictionary } from './dictionaryContext'
import { DictionaryPopover } from './DictionaryPopover'

interface OpenEntry {
  target: DictionaryTarget
  anchor: DOMRect
}

export function DictionaryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<OpenEntry | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const show = useCallback<OpenDictionary>(
    (target, anchor) => setOpen({ target, anchor: anchor.getBoundingClientRect() }),
    [],
  )

  return (
    <DictionaryContext.Provider value={show}>
      {children}
      {open && <DictionaryPopover target={open.target} anchor={open.anchor} onClose={close} />}
    </DictionaryContext.Provider>
  )
}
