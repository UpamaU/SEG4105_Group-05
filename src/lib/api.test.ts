/**
 * Integration tests for src/lib/api.ts against the live Supabase demo project.
 * Needs .env.local and the sql/ scripts applied. Tests that write data create their own
 * event and delete it afterwards, so seeded data is left alone.
 */
import { afterAll, describe, expect, it } from 'vitest'
import {
  cancelRegistration,
  checkInTicket,
  createEvent,
  deleteEvent,
  getAttendeesForEvent,
  getClubs,
  getEvents,
  getMyTickets,
  getSavedEvents,
  registerForEvent,
  searchEvents,
  toggleSavedEvent,
  updateEvent,
  type CreateEventInput,
} from './api'
import { setCurrentRole } from './currentUser'
import { supabase } from './supabaseClient'

/** Returns a date string N days from today (YYYY-MM-DD). */
function daysFromNow(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Builds valid event input, with optional overrides. */
function eventInput(overrides: Partial<CreateEventInput> = {}): CreateEventInput {
  return {
    title: 'TEST EVENT',
    description: 'created by api.test.ts',
    location: 'Test Room',
    date: daysFromNow(5),
    time: '18:00',
    capacity: 2,
    category: 'Social',
    ...overrides,
  }
}

/** Creates a temporary event as the club and returns its id. */
async function makeEvent(overrides: Partial<CreateEventInput> = {}): Promise<string> {
  setCurrentRole('club')
  return (await createEvent(eventInput(overrides))).id
}

/** Deletes a temporary event as the club. */
async function removeEvent(id: string) {
  setCurrentRole('club')
  await deleteEvent(id)
}

afterAll(() => setCurrentRole(null))

describe('browsing events', () => {
  it('hides past events when options are applied', async () => {
    const titles = (await getEvents({})).map((e) => e.title)
    expect(titles).not.toContain('Campus 5K')
    expect(titles).toContain('Welcome Mixer')
  })

  it('has no Career events (empty-state case)', async () => {
    expect(await getEvents({ category: 'Career' })).toEqual([])
  })

  it('searches by title text', async () => {
    const result = await searchEvents('robotics')
    expect(result.map((e) => e.title)).toContain('Robotics Workshop')
  })

  it('sorts by popularity with Board Game Night first', async () => {
    const result = await getEvents({ sort: 'popular' })
    expect(result[0]?.title).toBe('Board Game Night')
  })

  it('filters by location, case-insensitive', async () => {
    const result = await getEvents({ location: 'stem' })
    expect(result.map((e) => e.title)).toEqual(['Robotics Workshop'])
  })
})

describe('clubs', () => {
  it('lists at least 4 clubs and filters by category', async () => {
    expect((await getClubs()).length).toBeGreaterThanOrEqual(4)
    const sports = await getClubs({ category: 'Sports' })
    expect(sports.map((c) => c.name)).toEqual(['Gee-Gees Run Club'])
  })
})

describe('roles', () => {
  it('rejects students creating events and clubs registering', async () => {
    setCurrentRole('student')
    await expect(createEvent(eventInput())).rejects.toThrow('Only clubs')
    const id = await makeEvent()
    setCurrentRole('club')
    await expect(registerForEvent(id)).rejects.toThrow('Only students')
    await removeEvent(id)
  })

  it('stops students reading attendee names', async () => {
    setCurrentRole('student')
    await expect(getAttendeesForEvent('x')).rejects.toThrow('Only clubs')
  })
})

describe('registration', () => {
  it('registers, rejects a duplicate, then cancels', async () => {
    const id = await makeEvent()
    try {
      setCurrentRole('student')
      const rsvp = await registerForEvent(id)
      expect(rsvp.ticketCode).toHaveLength(8)
      await expect(registerForEvent(id)).rejects.toThrow('Already registered')
      expect((await getMyTickets()).some((t) => t.rsvp.id === rsvp.id)).toBe(true)
      await cancelRegistration(rsvp.id)
      expect((await getMyTickets()).some((t) => t.rsvp.id === rsvp.id)).toBe(false)
    } finally {
      await removeEvent(id)
    }
  })

  it('rejects registration when the event is full', async () => {
    const id = await makeEvent({ capacity: 1 })
    try {
      // Fill the only spot with another seeded student (Avery Patel).
      await supabase
        .from('rsvps')
        .insert({ event_id: id, user_id: '00000000-0000-0000-0000-000000000002' })
      setCurrentRole('student')
      await expect(registerForEvent(id)).rejects.toThrow('Event is full')
    } finally {
      await removeEvent(id)
    }
  })

  it('rejects lowering capacity below the RSVP count', async () => {
    const id = await makeEvent({ capacity: 3 })
    try {
      setCurrentRole('student')
      await registerForEvent(id)
      setCurrentRole('club')
      await expect(updateEvent(id, eventInput({ capacity: 0 }))).rejects.toThrow('Capacity')
    } finally {
      await removeEvent(id)
    }
  })

  it('rejects events dated in the past', async () => {
    setCurrentRole('club')
    await expect(createEvent(eventInput({ date: '2020-01-01' }))).rejects.toThrow('past')
  })
})

describe('check-in', () => {
  it('rejects unknown and already-used ticket codes', async () => {
    setCurrentRole('club')
    await expect(checkInTicket('NOPE0000')).rejects.toThrow('Ticket not found')
    await expect(checkInTicket('BGN00001')).rejects.toThrow('Already checked in')
  })

  it('checks in once, blocks cancel after check-in, and cascades on delete', async () => {
    const id = await makeEvent()
    try {
      setCurrentRole('student')
      const rsvp = await registerForEvent(id)
      setCurrentRole('club')
      const result = await checkInTicket(rsvp.ticketCode)
      expect(result.studentName).toBe('Maya Chen')
      expect(result.checkedIn).toBe(true)
      await expect(checkInTicket(rsvp.ticketCode)).rejects.toThrow('Already checked in')
      setCurrentRole('student')
      await expect(cancelRegistration(rsvp.id)).rejects.toThrow('Checked-in')
    } finally {
      await removeEvent(id)
    }
    setCurrentRole('student')
    expect((await getMyTickets()).some((t) => t.event.id === id)).toBe(false)
  })

  it('lists seeded attendees for the club', async () => {
    setCurrentRole('club')
    const bgn = (await getEvents()).find((e) => e.title === 'Board Game Night')
    const attendees = await getAttendeesForEvent(bgn!.id)
    expect(attendees.length).toBeGreaterThanOrEqual(4)
    expect(attendees.filter((a) => a.checkedIn).length).toBeGreaterThanOrEqual(2)
  })
})

describe('saved events', () => {
  it('toggles a bookmark on and off', async () => {
    const id = await makeEvent()
    try {
      setCurrentRole('student')
      expect(await toggleSavedEvent(id)).toBe(true)
      expect((await getSavedEvents()).some((e) => e.id === id)).toBe(true)
      expect(await toggleSavedEvent(id)).toBe(false)
    } finally {
      await removeEvent(id)
    }
  })
})
