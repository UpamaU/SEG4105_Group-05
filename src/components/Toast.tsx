/**
 * Toast provider and floating success/error message that auto-dismisses.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { ToastContext, type ToastType } from './useToast'

type ToastState = {
  message: string
  type: ToastType
} | null

const DISMISS_MS = 3000

/** Check mark for success toasts. */
function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5 10 17.5 19 7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** X mark for error toasts. */
function ErrorIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 7l10 10M17 7 7 17"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Provides toast state and renders the floating message above nav. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null)

  /** Shows a toast and clears it after a short delay. */
  function showToast(message: string, type: ToastType = 'success') {
    setToast({ message, type })
  }

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), DISMISS_MS)
    return () => window.clearTimeout(id)
  }, [toast])

  const isError = toast?.type === 'error'

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          className="absolute right-[18px] bottom-[84px] left-[18px] z-70 flex items-center gap-2.5 rounded-[15px] bg-[#313131] px-3.5 py-3 text-[11px] font-semibold text-white shadow-[0_12px_30px_rgba(49,49,49,0.22)]"
        >
          <span
            className={`grid size-6 shrink-0 place-items-center rounded-full ${
              isError ? 'bg-[#a34c39]' : 'bg-orange'
            }`}
          >
            {isError ? <ErrorIcon /> : <CheckIcon />}
          </span>
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  )
}
