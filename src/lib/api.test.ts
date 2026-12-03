/**
 * Unit tests for mock API helpers: cancelRegistration, saved events, and category filters.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  cancelRegistration,
  checkInTicket,
  getEvents,
  getMyTickets,
  getSavedEvents,
  getSpotsLeft,
  isEventSaved,
  registerForEvent,
  searchEvents,
  toggleSavedEvent,
} from './api'
import { events, rsvps, savedEventIds } from './mockData'

/** Clears shared in-memory RSVPs between tests. */
function resetRsvps() {
  rsvps.length = 0
}

/** Clears shared in-memory bookmarks between tests. */
function resetSaved() {
  savedEventIds.length = 0
}

describe('cancelRegistration', () => {
  beforeEach(() => {
    resetRsvps()
  })

  it('removes the RSVP and frees a spot', async () => {
    const rsvp = await registerForEvent('event-1')
    const spotsBefore = await getSpotsLeft('event-1')

    await cancelRegistration(rsvp.id)

    const tickets = await getMyTickets()
    const spotsAfter = await getSpotsLeft('event-1')

    expect(tickets.find((item) => item.rsvp.id === rsvp.id)).toBeUndefined()
    expect(spotsAfter).toBe(spotsBefore + 1)
  })

  it('throws when the RSVP id is unknown', async () => {
    await expect(cancelRegistration('rsvp-missing')).rejects.toThrow('RSVP not found')
  })

  it('throws when the ticket is already checked in', async () => {
    const rsvp = await registerForEvent('event-2')
    await checkInTicket(rsvp.ticketCode)

    await expect(cancelRegistration(rsvp.id)).rejects.toThrow(
      'Checked-in tickets cannot be cancelled',
    )
    expect(rsvps.some((item) => item.id === rsvp.id)).toBe(true)
  })
})

describe('saved events', () => {
  beforeEach(() => {
    resetSaved()
  })

  it('saves an event and reports it as saved', async () => {
    const saved = await toggleSavedEvent('event-2')

    expect(saved).toBe(true)
    expect(await isEventSaved('event-2')).toBe(true)
    const list = await getSavedEvents()
    expect(list.map((event) => event.id)).toEqual(['event-2'])
  })

  it('unsaves an event and removes it from the saved list', async () => {
    await toggleSavedEvent('event-1')
    const removed = await toggleSavedEvent('event-1')

    expect(removed).toBe(false)
    expect(await isEventSaved('event-1')).toBe(false)
    expect(await getSavedEvents()).toEqual([])
  })

  it('throws when toggling or checking an unknown event id', async () => {
    await expect(toggleSavedEvent('event-missing')).rejects.toThrow('Event not found')
    await expect(isEventSaved('event-missing')).rejects.toThrow('Event not found')
  })

  it('returns saved events soonest first', async () => {
    await toggleSavedEvent('event-6')
    await toggleSavedEvent('event-2')
    await toggleSavedEvent('event-4')

    const list = await getSavedEvents()
    expect(list.map((event) => event.id)).toEqual(['event-4', 'event-2', 'event-6'])
  })
})

describe('getEvents category filter', () => {
  it('returns only events in the matching category', async () => {
    const result = await getEvents('Academic')
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((event) => event.category === 'Academic')).toBe(true)
  })

  it('returns every event when no category is provided (All)', async () => {
    const result = await getEvents()
    expect(result).toHaveLength(events.length)
  })

  it('returns an empty list when no events match the category', async () => {
    const result = await getEvents('Career')
    expect(result).toEqual([])
  })
})

describe('searchEvents category filter', () => {
  it('returns only matching-category events for a query', async () => {
    const result = await searchEvents('night', 'Social')
    expect(result).toHaveLength(1)
    expect(result[0]?.title).toBe('Board Game Night')
    expect(result.every((event) => event.category === 'Social')).toBe(true)
  })

  it('returns query matches across all categories when none is provided', async () => {
    const result = await searchEvents('campus')
    expect(result.length).toBeGreaterThan(0)
    expect(result.some((event) => event.category === 'Sports')).toBe(true)
  })

  it('returns an empty list when the query and category have no matches', async () => {
    const result = await searchEvents('mixer', 'Sports')
    expect(result).toEqual([])
  })
})
