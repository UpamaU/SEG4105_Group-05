/**
 * Current signed-in user for API and role checks.
 * Later, replace the body of this function with the Supabase Auth session, and nothing else needs to change.
 */
import { clubUser, studentUser } from './mockData'

export type CurrentUser = {
  id: string
  role: 'student' | 'club'
}

/** Mock role chosen on the Role Select screen; synced from RoleProvider. */
let selectedRole: 'student' | 'club' | null = null

/**
 * Updates the mock current role so getCurrentUser() matches Role Select.
 * Tests and RoleProvider call this; auth will replace getCurrentUser instead.
 */
export function setCurrentRole(role: 'student' | 'club' | null) {
  selectedRole = role
}

/**
 * Returns the current user id and role, or null when signed out / no role chosen.
 * Later, replace the body of this function with the Supabase Auth session, and nothing else needs to change.
 */
export function getCurrentUser(): CurrentUser | null {
  if (selectedRole === 'student') {
    return { id: studentUser.id, role: 'student' }
  }
  if (selectedRole === 'club') {
    return { id: clubUser.id, role: 'club' }
  }
  return null
}
