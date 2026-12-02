/**
 * Lets the user pick student or club with no login.
 */
import { useNavigate } from 'react-router-dom'
import { useRole, type Role } from '../context/RoleContext'

/** Two continue buttons that set RoleContext then go home. */
export function RoleSelect() {
  const { setRole } = useRole()
  const navigate = useNavigate()

  /** Saves the chosen role and opens the home tab. */
  function continueAs(role: Role) {
    setRole(role)
    navigate('/home')
  }

  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-4 px-8">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">Continue as</h1>
      <button
        type="button"
        className="w-full rounded-xl bg-gray-900 py-3 text-sm font-medium text-white"
        onClick={() => continueAs('student')}
      >
        Continue as Student
      </button>
      <button
        type="button"
        className="w-full rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-900"
        onClick={() => continueAs('club')}
      >
        Continue as Club
      </button>
    </div>
  )
}
