/**
 * Route guard that redirects when the current role is not allowed.
 */
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useRole, type Role } from '../context/useRole'

/** Renders children only for the required role; otherwise redirects. */
export function RequireRole({
  role,
  redirectTo,
  children,
}: {
  role: Role
  redirectTo: string
  children: ReactNode
}) {
  const { role: current } = useRole()
  if (current !== role) {
    return <Navigate to={redirectTo} replace />
  }
  return children
}
