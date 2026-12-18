import { useRef, useState } from 'react'
import { errorText } from '../i18n/errors'
import { useI18n } from '../i18n/useI18n'
import { ConfirmDialog } from './ConfirmDialog'
import type { GameLibrary } from './useGameLibrary'

export function LibraryBackup({ library }: { library: GameLibrary }) {
  const { t } = useI18n()
  const text = t.library.backup
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<File | null>(null)
  const [status, setStatus] = useState<{ kind: 'done' | 'error'; message: string } | null>(null)

  async function confirmImport() {
    if (!pending) return
    const file = pending
    setPending(null)
    try {
      await library.importData(file)
      setStatus({ kind: 'done', message: text.imported })
    } catch (error) {
      setStatus({ kind: 'error', message: errorText(error) })
    }
  }

  return (
    <div className="library-backup">
      <p className="muted">
        {library.libraryFile ? (
          <>
            {text.savedIn} <code title={library.libraryFile}>{library.libraryFile}</code>
          </>
        ) : (
          text.notSynced
        )}
      </p>
      {library.savesDirectory && (
        <p className="muted">
          {text.savesIn} <code title={library.savesDirectory}>{library.savesDirectory}</code>
        </p>
      )}
      <div className="library-backup-actions">
        <button className="button" onClick={library.exportData}>
          {text.export}
        </button>
        <button className="button" onClick={() => input.current?.click()}>
          {text.import}
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            setStatus(null)
            setPending(e.target.files?.[0] ?? null)
            e.target.value = ''
          }}
        />
      </div>
      {status && <p className={status.kind === 'error' ? 'error' : 'library-backup-done'}>{status.message}</p>}
      {pending && (
        <ConfirmDialog
          title={text.confirmTitle}
          confirmLabel={text.confirm}
          onConfirm={() => void confirmImport()}
          onCancel={() => setPending(null)}
        >
          <p>{text.confirmBody(pending.name)}</p>
        </ConfirmDialog>
      )}
    </div>
  )
}
