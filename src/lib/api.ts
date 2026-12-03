/**
 * Async mock API that reads and writes in-memory data.
 */
import {
  clubs,
  clubUser,
  events,
  rsvps,
  savedEventIds,
  studentUser,
  users,
  type Category,
  type ClubProfile,
  type CreateEventInput,
  type Event,
  type Rsvp,
  type UpdateClubProfileInput,
  type User,
} from './mockData'

export type {
  Category,
  ClubProfile,
  CreateEventInput,
  Event,
  Rsvp,
  UpdateClubProfileInput,
  User,
}
export { CATEGORIES } from './mockData'

/** Simple email shape check for club contact validation. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** One RSVP row enriched with the student's display name for club lists. */
export type Attendee = {
  studentName: string
  ticketCode: string
  checkedIn: boolean
  checkedInAt: string | null
}

/** Checked-in vs total RSVP counts for a single event. */
export type CheckInCounts = {
  checkedIn: number
  total: number
}

/** Latest door check-in with student and event labels. */
export type RecentCheckIn = {
  studentName: string
  eventTitle: string
  checkedInAt: string
  ticketCode: string
}

/** checkInTicket result: RSVP fields plus the student's name. */
export type CheckInResult = Rsvp & { studentName: string }

/** Club-owned event plus how many students have RSVPed. */
export type MyEvent = Event & { rsvpCount: number }

/** Throws when a student (or missing role) tries to use club-only APIs. */
function requireClub(
  role: 'student' | 'club' | null | undefined,
  message = 'Only clubs can access attendee check-in data',
) {
  if (role !== 'club') {
    throw new Error(message)
  }
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/**
 * Validates create/update event fields: required strings, no past date,
 * and capacity at least 1. Returns a trimmed CreateEventInput.
 */
function validateEventInput(data: CreateEventInput): CreateEventInput {
  const title = data.title.trim()
  if (!title) {
    throw new Error('Title is required')
  }

  const location = data.location.trim()
  if (!location) {
    throw new Error('Location is required')
  }

  const date = data.date.trim()
  if (!date) {
    throw new Error('Date is required')
  }
  if (date < todayStamp()) {
    throw new Error('Date cannot be in the past')
  }

  const time = data.time.trim()
  if (!time) {
    throw new Error('Time is required')
  }

  if (!Number.isInteger(data.capacity) || data.capacity < 1) {
    throw new Error('Capacity must be at least 1')
  }

  if (!data.category) {
    throw new Error('Category is required')
  }

  return {
    title,
    description: data.description.trim(),
    location,
    date,
    time,
    capacity: data.capacity,
    category: data.category,
  }
}

/** Finds a club-owned event or throws a clear not-found / ownership error. */
function requireOwnEvent(eventId: string): Event {
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }
  if (event.clubId !== clubUser.id) {
    throw new Error('Event belongs to another club')
  }
  return event
}

/** Returns true when no category filter is set or the event matches it. */
function matchesCategory(event: Event, category?: Category): boolean {
  return !category || event.category === category
}

/** Returns a user by id, or undefined if missing. */
export async function getUserById(id: string): Promise<User | undefined> {
  return users.find((user) => user.id === id)
}

/** Returns the mock student or club user for the current role. */
export async function getUserForRole(role: 'student' | 'club'): Promise<User> {
  return role === 'club' ? clubUser : studentUser
}

/** Returns a club profile by id, or undefined if missing. */
export async function getClubProfile(clubId: string): Promise<ClubProfile | undefined> {
  return clubs.find((club) => club.id === clubId)
}

/** Returns the in-memory club account for the current club role. */
export async function getClubForCurrentUser(): Promise<ClubProfile> {
  return clubUser
}

/**
 * Updates the current club profile in memory (club role only).
 * Requires a non-empty name and a contact email that looks like an email.
 */
export async function updateClubProfile(
  data: UpdateClubProfileInput,
  role: 'student' | 'club' | null,
): Promise<ClubProfile> {
  requireClub(role, 'Only clubs can update a club profile')

  const name = data.name.trim()
  if (!name) {
    throw new Error('Club name is required')
  }

  const contactEmail = data.contactEmail.trim()
  if (!EMAIL_PATTERN.test(contactEmail)) {
    throw new Error('Contact email must look like an email address')
  }

  clubUser.name = name
  clubUser.bio = data.bio.trim()
  clubUser.category = data.category
  clubUser.contactEmail = contactEmail
  clubUser.email = contactEmail
  clubUser.logoUrl = data.logoUrl?.trim() || undefined

  return clubUser
}

/** Returns every event, optionally filtered by category. */
export async function getEvents(category?: Category): Promise<Event[]> {
  return events.filter((event) => matchesCategory(event, category))
}

/** Returns open spots for an event (capacity minus RSVPs). */
export async function getSpotsLeft(eventId: string): Promise<number> {
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }
  const taken = rsvps.filter((rsvp) => rsvp.eventId === eventId).length
  return event.capacity - taken
}

/** Returns one event by id, or undefined if missing. */
export async function getEventById(id: string): Promise<Event | undefined> {
  return events.find((event) => event.id === id)
}

/**
 * Returns events whose title, description, or location match the query,
 * optionally filtered by category.
 */
export async function searchEvents(
  query: string,
  category?: Category,
): Promise<Event[]> {
  const q = query.trim().toLowerCase()
  return events.filter((event) => {
    if (!matchesCategory(event, category)) return false
    if (!q) return true
    const haystack = `${event.title} ${event.description} ${event.location}`
    return haystack.toLowerCase().includes(q)
  })
}

/** Returns events on a given YYYY-MM-DD date. */
export async function getEventsByDate(date: string): Promise<Event[]> {
  return events.filter((event) => event.date === date)
}

/** RSVPs the current student, or throws if full or already registered. */
export async function registerForEvent(eventId: string): Promise<Rsvp> {
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }

  const already = rsvps.find(
    (rsvp) => rsvp.eventId === eventId && rsvp.userId === studentUser.id,
  )
  if (already) {
    throw new Error('Already registered')
  }

  const taken = rsvps.filter((rsvp) => rsvp.eventId === eventId).length
  if (taken >= event.capacity) {
    throw new Error('Event is full')
  }

  const rsvp: Rsvp = {
    id: `rsvp-${rsvps.length + 1}`,
    eventId,
    userId: studentUser.id,
    ticketCode: `TCK-${eventId}-${rsvps.length + 1}`,
    checkedIn: false,
    checkedInAt: null,
  }
  rsvps.push(rsvp)
  return rsvp
}

/** Returns the current student's RSVPs with their events. */
export async function getMyTickets(): Promise<{ rsvp: Rsvp; event: Event }[]> {
  return rsvps
    .filter((rsvp) => rsvp.userId === studentUser.id)
    .flatMap((rsvp) => {
      const event = events.find((item) => item.id === rsvp.eventId)
      return event ? [{ rsvp, event }] : []
    })
}

/** Adds an event owned by the club user after validating fields. */
export async function createEvent(data: CreateEventInput): Promise<Event> {
  const validated = validateEventInput(data)
  const event: Event = {
    id: `event-${events.length + 1}`,
    clubId: clubUser.id,
    ...validated,
  }
  events.push(event)
  return event
}

/**
 * Returns the current club's events (upcoming and past) with RSVP counts.
 * Students and missing roles are rejected.
 */
export async function getMyEvents(
  role: 'student' | 'club' | null,
): Promise<MyEvent[]> {
  requireClub(role, 'Only clubs can view their events')

  return events
    .filter((event) => event.clubId === clubUser.id)
    .map((event) => ({
      ...event,
      rsvpCount: rsvps.filter((rsvp) => rsvp.eventId === event.id).length,
    }))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
}

/**
 * Updates a club-owned event after ownership and field checks.
 * Capacity cannot drop below the current RSVP count.
 */
export async function updateEvent(
  eventId: string,
  data: CreateEventInput,
  role: 'student' | 'club' | null,
): Promise<Event> {
  requireClub(role, 'Only clubs can update events')
  const event = requireOwnEvent(eventId)
  const validated = validateEventInput(data)

  const rsvpCount = rsvps.filter((rsvp) => rsvp.eventId === eventId).length
  if (validated.capacity < rsvpCount) {
    throw new Error('Capacity cannot be lower than the current RSVP count')
  }

  event.title = validated.title
  event.description = validated.description
  event.location = validated.location
  event.date = validated.date
  event.time = validated.time
  event.capacity = validated.capacity
  event.category = validated.category

  return event
}

/**
 * Deletes a club-owned event and clears its RSVPs and saved bookmarks.
 */
export async function deleteEvent(
  eventId: string,
  role: 'student' | 'club' | null,
): Promise<void> {
  requireClub(role, 'Only clubs can delete events')
  requireOwnEvent(eventId)

  const eventIndex = events.findIndex((item) => item.id === eventId)
  events.splice(eventIndex, 1)

  for (let i = rsvps.length - 1; i >= 0; i -= 1) {
    if (rsvps[i]?.eventId === eventId) {
      rsvps.splice(i, 1)
    }
  }

  for (let i = savedEventIds.length - 1; i >= 0; i -= 1) {
    if (savedEventIds[i] === eventId) {
      savedEventIds.splice(i, 1)
    }
  }
}

/** Marks a ticket checked in by code. Duplicate check-ins are rejected. */
export async function checkInTicket(code: string): Promise<CheckInResult> {
  const rsvp = rsvps.find((item) => item.ticketCode === code)
  if (!rsvp) {
    throw new Error('Ticket not found')
  }
  if (rsvp.checkedIn) {
    throw new Error('Already checked in')
  }
  rsvp.checkedIn = true
  rsvp.checkedInAt = new Date().toISOString()
  const student = users.find((user) => user.id === rsvp.userId)
  return { ...rsvp, studentName: student?.name ?? 'Unknown student' }
}

/** Returns RSVPs for an event with student names (club only). */
export async function getAttendeesForEvent(
  eventId: string,
  role: 'student' | 'club' | null,
): Promise<Attendee[]> {
  requireClub(role)
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }

  return rsvps
    .filter((rsvp) => rsvp.eventId === eventId)
    .map((rsvp) => {
      const student = users.find((user) => user.id === rsvp.userId)
      return {
        studentName: student?.name ?? 'Unknown student',
        ticketCode: rsvp.ticketCode,
        checkedIn: rsvp.checkedIn,
        checkedInAt: rsvp.checkedInAt,
      }
    })
}

/** Returns checked-in and total RSVP counts for an event (club only). */
export async function getCheckInCounts(
  eventId: string,
  role: 'student' | 'club' | null,
): Promise<CheckInCounts> {
  requireClub(role)
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }

  const forEvent = rsvps.filter((rsvp) => rsvp.eventId === eventId)
  return {
    checkedIn: forEvent.filter((rsvp) => rsvp.checkedIn).length,
    total: forEvent.length,
  }
}

/** Returns the latest check-ins across events with names (club only). */
export async function getRecentCheckIns(
  limit: number,
  role: 'student' | 'club' | null,
): Promise<RecentCheckIn[]> {
  requireClub(role)

  return rsvps
    .filter((rsvp) => rsvp.checkedIn && rsvp.checkedInAt)
    .slice()
    .sort((a, b) => (b.checkedInAt ?? '').localeCompare(a.checkedInAt ?? ''))
    .slice(0, Math.max(0, limit))
    .flatMap((rsvp) => {
      const student = users.find((user) => user.id === rsvp.userId)
      const event = events.find((item) => item.id === rsvp.eventId)
      if (!event || !rsvp.checkedInAt) return []
      return [
        {
          studentName: student?.name ?? 'Unknown student',
          eventTitle: event.title,
          checkedInAt: rsvp.checkedInAt,
          ticketCode: rsvp.ticketCode,
        },
      ]
    })
}

/** Removes the current student's RSVP, freeing a spot. Checked-in tickets stay. */
export async function cancelRegistration(rsvpId: string): Promise<void> {
  const index = rsvps.findIndex((rsvp) => rsvp.id === rsvpId)
  if (index === -1) {
    throw new Error('RSVP not found')
  }

  const rsvp = rsvps[index]
  if (rsvp.userId !== studentUser.id) {
    throw new Error('RSVP does not belong to the current student')
  }
  if (rsvp.checkedIn) {
    throw new Error('Checked-in tickets cannot be cancelled')
  }

  rsvps.splice(index, 1)
}

/** Returns whether the current student has bookmarked this event. */
export async function isEventSaved(eventId: string): Promise<boolean> {
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }
  return savedEventIds.includes(eventId)
}

/** Toggles a bookmark for the current student and returns the new saved state. */
export async function toggleSavedEvent(eventId: string): Promise<boolean> {
  const event = events.find((item) => item.id === eventId)
  if (!event) {
    throw new Error('Event not found')
  }

  const index = savedEventIds.indexOf(eventId)
  if (index === -1) {
    savedEventIds.push(eventId)
    return true
  }

  savedEventIds.splice(index, 1)
  return false
}

/** Returns bookmarked events for the current student, soonest first. */
export async function getSavedEvents(): Promise<Event[]> {
  return savedEventIds
    .flatMap((eventId) => {
      const event = events.find((item) => item.id === eventId)
      return event ? [event] : []
    })
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
}
