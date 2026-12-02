/**
 * Role context value and hook for reading student/club role.
 */
import { createContext, useContext } from 'react'

export type Role = 'student' | 'club'

export type RoleContextValue = {
  role: Role | null
  setRole: (role: Role | null) => void
}

export const RoleContext = createContext<RoleContextValue | null>(null)

/** Reads the current role. Must be used inside RoleProvider. */
export function useRole() {
  const ctx = useContext(RoleContext)
  if (!ctx) {
    throw new Error('useRole must be used inside RoleProvider')
  }
  return ctx
}
