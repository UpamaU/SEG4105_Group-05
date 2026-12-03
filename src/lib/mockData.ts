/**
 * Shared app types, the category list, and the seeded demo user ids (must match sql/02_seed.sql).
 * The data itself now lives in Supabase.
 */

export type User = {
  id: string
  name: string
  email: string
  role: 'student' | 'club'
}

/** Campus event categories used for tags and filters. */
export type Category = 'Social' | 'Academic' | 'Sports' | 'Career' | 'Arts'

/** Ordered list of every category for selects and chip rows. */
export const CATEGORIES: Category[] = [
  'Social',
  'Academic',
  'Sports',
  'Career',
  'Arts',
]

/** Club account with public profile fields for display and editing. */
export type ClubProfile = User & {
  bio: string
  category: Category
  contactEmail: string
  logoUrl?: string
}

/** Editable club profile fields accepted by updateClubProfile. */
export type UpdateClubProfileInput = {
  name: string
  bio: string
  category: Category
  contactEmail: string
  logoUrl?: string
}

export type Event = {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  capacity: number
  clubId: string
  category: Category
  /** ISO timestamp used for "newest" sort. */
  createdAt: string
}

export type Rsvp = {
  id: string
  eventId: string
  userId: string
  ticketCode: string
  checkedIn: boolean
  checkedInAt: string | null
}

export type CreateEventInput = {
  title: string
  description: string
  date: string
  time: string
  location: string
  capacity: number
  category: Category
}

/** Seeded student (Maya Chen) used when "Continue as Student" is chosen. */
export const CURRENT_STUDENT_ID = '00000000-0000-0000-0000-000000000001'

/** Seeded club (Robotics Club) used when "Continue as Club" is chosen. */
export const CURRENT_CLUB_ID = '00000000-0000-0000-0000-0000000000a1'
