/**
 * Resets the shared page scroll container when the route pathname changes.
 */
import { useEffect, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'

/** Scrolls the layout container (and window as fallback) to the top on pathname change. */
export function ScrollToTop({
  scrollRef,
}: {
  scrollRef: RefObject<HTMLElement | null>
}) {
  const { pathname } = useLocation()

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [pathname, scrollRef])

  return null
}
