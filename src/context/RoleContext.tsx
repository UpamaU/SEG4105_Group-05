/**
 * Holds the current app role (student or club) with no auth.
 */
import { useState, type ReactNode } from 'react'
import { RoleContext, type Role } from './useRole'

/** Provides role state to the tree. */
export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role | null>(null)

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  )
}
