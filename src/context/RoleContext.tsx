/**
 * Holds the current app role (student or club) with no auth.
 */
import { useState, type ReactNode } from 'react'
import { setCurrentRole } from '../lib/currentUser'
import { RoleContext, type Role } from './useRole'

/** Provides role state to the tree and keeps getCurrentUser in sync. */
export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role | null>(null)

  /** Updates React role state and the auth-ready currentUser helper. */
  function setRole(next: Role | null) {
    setCurrentRole(next)
    setRoleState(next)
  }

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  )
}
