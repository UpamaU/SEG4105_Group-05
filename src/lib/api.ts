/**
 * Async mock API that reads and writes in-memory data.
 */
import {
  clubUser,
  events,
  rsvps,
  savedEventIds,
  studentUser,
  users,
  type Category,
  type CreateEventInput,
  type Event,
  type Rsvp,
  type User,
} from './mockData'

export type { Category, CreateEventInput, Event, Rsvp, User }
export { CATEGORIES } from './mockData'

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

/** Adds an event owned by the club user. */
export async function createEvent(data: CreateEventInput): Promise<Event> {
  const event: Event = {
    id: `event-${events.length + 1}`,
    clubId: clubUser.id,
    ...data,
  }
  events.push(event)
  return event
}

/** Marks a ticket checked in by code. Duplicate check-ins are rejected. */
export async function checkInTicket(code: string): Promise<Rsvp> {
  const rsvp = rsvps.find((item) => item.ticketCode === code)
  if (!rsvp) {
    throw new Error('Ticket not found')
  }
  if (rsvp.checkedIn) {
    throw new Error('Already checked in')
  }
  rsvp.checkedIn = true
  rsvp.checkedInAt = new Date().toISOString()
  return rsvp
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
