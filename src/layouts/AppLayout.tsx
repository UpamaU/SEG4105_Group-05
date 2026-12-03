/**
 * Layout for tabbed screens: page outlet plus bottom nav.
 */
import { useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { ScrollToTop } from '../components/ScrollToTop'
import { StatusBarSpacer } from './StatusBarSpacer'

/** Stacks routed content above the bottom nav. */
export function AppLayout() {
  const scrollRef = useRef<HTMLDivElement>(null)

  return (
    <>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <ScrollToTop scrollRef={scrollRef} />
        <StatusBarSpacer />
        <Outlet />
      </div>
      <BottomNav />
    </>
  )
}
