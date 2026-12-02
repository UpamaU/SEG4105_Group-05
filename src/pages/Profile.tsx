/**
 * Profile tab. Club role gets extra organizer actions.
 */
import { Link } from 'react-router-dom'
import { useRole } from '../context/RoleContext'

/** Shows profile plus club-only Create Event and Scan Ticket. */
export function Profile() {
  const { role } = useRole()

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold text-gray-900">Profile</h1>
      <p className="mt-2 text-sm text-gray-500">
        Role: {role ?? 'not selected'}
      </p>
      {role === 'club' && (
        <div className="mt-6 flex flex-col gap-3">
          <Link
            to="/create-event"
            className="rounded-xl bg-gray-900 py-3 text-center text-sm font-medium text-white"
          >
            Create Event
          </Link>
          <button
            type="button"
            className="rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-900"
          >
            Scan Ticket
          </button>
        </div>
      )}
    </main>
  )
}
