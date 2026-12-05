import { useEffect, useRef } from 'react'
import './ConfirmDialog.css'

export type ConfirmRequest = {
  title: string
  message: string
  confirmLabel: string
}

type ConfirmDialogProps = {
  request: ConfirmRequest | null
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({ request, onConfirm, onCancel }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (request && !dialog.open) dialog.showModal()
    if (!request && dialog.open) dialog.close()
  }, [request])

  return (
    <dialog ref={dialogRef} className="confirm-dialog" aria-labelledby="confirm-title" onClose={onCancel}>
      {request ? (
        <>
          <h2 id="confirm-title">{request.title}</h2>
          <p>{request.message}</p>
          <div className="confirm-actions">
            <button type="button" className="confirm-cancel" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="confirm-accept" onClick={onConfirm}>
              {request.confirmLabel}
            </button>
          </div>
        </>
      ) : null}
    </dialog>
  )
}
