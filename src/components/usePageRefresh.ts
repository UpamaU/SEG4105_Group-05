/**
 * Shared refresh-key + toast helpers for pages that reload API data.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from './useToast'

/** Tracks a manual refresh and shows Updated / error toasts when the load finishes. */
export function usePageRefresh() {
  const { showToast } = useToast()
  const showToastRef = useRef(showToast)
  const [refreshKey, setRefreshKey] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const pendingRef = useRef(false)

  useEffect(() => {
    showToastRef.current = showToast
  }, [showToast])

  /** Starts a manual refresh by bumping refreshKey. */
  const refresh = useCallback(() => {
    pendingRef.current = true
    setRefreshing(true)
    setRefreshKey((key) => key + 1)
  }, [])

  /** Ends a manual refresh and shows success or error toast. No-op if not refreshing. */
  const finishRefresh = useCallback((error?: unknown) => {
    if (!pendingRef.current) return
    pendingRef.current = false
    setRefreshing(false)
    if (error != null) {
      showToastRef.current(
        error instanceof Error ? error.message : 'Could not refresh',
        'error',
      )
      return
    }
    showToastRef.current('Updated')
  }, [])

  return { refreshKey, refreshing, refresh, finishRefresh }
}
