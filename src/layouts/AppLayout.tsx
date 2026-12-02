/**
 * Layout for tabbed screens: page outlet plus bottom nav.
 */
import { Outlet } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'

/** Stacks routed content above the bottom nav. */
export function AppLayout() {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Outlet />
      </div>
      <BottomNav />
    </>
  )
}
