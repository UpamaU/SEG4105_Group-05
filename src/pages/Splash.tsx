/**
 * First screen shown on launch.
 */
import { Link } from 'react-router-dom'

/** Simple splash with a path into role selection. */
export function Splash() {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-6 px-8">
      <h1 className="text-2xl font-semibold text-gray-900">Campus Events</h1>
      <p className="text-center text-sm text-gray-500">
        Discover and host campus events.
      </p>
      <Link
        to="/role"
        className="rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white"
      >
        Get started
      </Link>
    </div>
  )
}
