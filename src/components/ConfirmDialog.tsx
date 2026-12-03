/**
 * Modal confirm/cancel dialog with an optional destructive confirm style.
 */
import { Button } from './Button'

type ConfirmDialogProps = {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Renders a centered confirm dialog over a dimmed backdrop. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div
      role="presentation"
      className="absolute inset-0 z-60 grid place-items-end bg-[rgba(32,29,27,0.52)] p-[18px] backdrop-blur-[4px]"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="relative w-full rounded-3xl bg-paper px-5 pt-6 pb-[18px] text-center shadow-[0_24px_70px_rgba(49,49,49,0.26)]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className="text-[19px] font-extrabold tracking-[-0.03em] text-ink">
          {title}
        </h2>
        <p className="mx-auto mt-1.5 mb-5 max-w-[285px] text-xs leading-relaxed text-muted">
          {message}
        </p>
        <Button
          variant={destructive ? 'danger' : 'primary'}
          className={
            destructive
              ? 'border-transparent bg-[#a34c39] text-white shadow-none'
              : undefined
          }
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <Button variant="ghost" className="mt-1.5" onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    </div>
  )
}
