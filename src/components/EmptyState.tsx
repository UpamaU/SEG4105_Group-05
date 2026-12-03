/**
 * Centered empty placeholder with an icon, message, and optional action.
 */
import type { ReactNode } from 'react'
import { Button } from './Button'

type EmptyStateProps = {
  icon: ReactNode
  message: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}

/** Shows a quiet empty-list state matching the Gather look. */
export function EmptyState({
  icon,
  message,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center text-center text-[#b5b9c3]">
      <span className="grid size-16 place-items-center rounded-[20px] border border-orange/35 bg-white text-orange-dark">
        {icon}
      </span>
      <h3 className="mt-3 mb-1 text-[17px] font-bold text-ink">{message}</h3>
      {description && (
        <p className="max-w-[250px] text-[13px] leading-normal text-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button variant="secondary" className="mt-4 w-auto px-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
