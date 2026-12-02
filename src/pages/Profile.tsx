/**
 * Profile tab: mock user, tickets, and club-only actions.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { getUserForRole, type User } from '../lib/api'

/** Shows the mock profile and role-specific buttons. */
export function Profile() {
  const { role, setRole } = useRole()
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (!role) {
      setUser(null)
      return
    }
    getUserForRole(role).then(setUser)
  }, [role])

  /** Clears the role and returns to role select. */
  function switchRole() {
    setRole(null)
    navigate('/role')
  }

  return (
    <main className="flex min-h-full flex-col p-6">
      <h1 className="text-xl font-semibold text-gray-900">Profile</h1>
      {user && (
        <div className="mt-4">
          <p className="text-lg font-semibold text-gray-900">{user.name}</p>
          <p className="mt-1 text-sm text-gray-500">{user.email}</p>
          <p className="mt-2 text-sm font-medium text-gray-700">
            {role === 'club' ? 'Club' : 'Student'}
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <Link
          to="/tickets"
          className="rounded-xl bg-gray-900 py-3 text-center text-sm font-medium text-white"
        >
          My Tickets
        </Link>
        {role === 'club' && (
          <>
            <Link
              to="/create-event"
              className="rounded-xl border border-gray-300 py-3 text-center text-sm font-medium text-gray-900"
            >
              Create Event
            </Link>
            <Link
              to="/scan"
              className="rounded-xl border border-gray-300 py-3 text-center text-sm font-medium text-gray-900"
            >
              Scan Ticket
            </Link>
          </>
        )}
      </div>

      <button
        type="button"
        className="mt-auto pt-8 text-sm font-medium text-gray-500"
        onClick={switchRole}
      >
        Switch Role
      </button>
    </main>
  )
}
