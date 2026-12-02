/**
 * Holds the current app role (student or club) with no auth.
 */
import { createContext, useContext, useState, type ReactNode } from 'react'

export type Role = 'student' | 'club'

type RoleContextValue = {
  role: Role | null
  setRole: (role: Role | null) => void
}

const RoleContext = createContext<RoleContextValue | null>(null)

/** Provides role state to the tree. */
export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role | null>(null)

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  )
}

/** Reads the current role. Must be used inside RoleProvider. */
export function useRole() {
  const ctx = useContext(RoleContext)
  if (!ctx) {
    throw new Error('useRole must be used inside RoleProvider')
  }
  return ctx
}
