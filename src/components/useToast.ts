/**
 * Toast context value and hook for showing brief success/error messages.
 */
import { createContext, useContext } from 'react'

export type ToastType = 'success' | 'error'

export type ToastContextValue = {
  showToast: (message: string, type?: ToastType) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

/** Reads toast helpers. Must be used inside ToastProvider. */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider')
  }
  return ctx
}
