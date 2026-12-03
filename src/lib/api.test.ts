/**
 * Unit tests for mock API helpers: cancelRegistration, saved events, category filters,
 * club profiles, club attendee / check-in helpers, and club event management.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  cancelRegistration,
  checkInTicket,
  createEvent,
  deleteEvent,
  getAttendeesForEvent,
  getCheckInCounts,
  getClubProfile,
  getEvents,
  getEventById,
  getMyEvents,
  getMyTickets,
  getRecentCheckIns,
  getSavedEvents,
  getSpotsLeft,
  isEventSaved,
  registerForEvent,
  searchEvents,
  toggleSavedEvent,
  updateClubProfile,
  updateEvent,
} from './api'
import { clubUser, events, rsvps, savedEventIds, type Event } from './mockData'

/** Snapshot of the current club profile used to restore after mutations. */
const clubSnapshot = {
  name: clubUser.name,
  bio: clubUser.bio,
  category: clubUser.category,
  contactEmail: clubUser.contactEmail,
  email: clubUser.email,
  logoUrl: clubUser.logoUrl,
}

/** Restores the in-memory club profile to its seed values. */
function resetClubProfile() {
  clubUser.name = clubSnapshot.name
  clubUser.bio = clubSnapshot.bio
  clubUser.category = clubSnapshot.category
  clubUser.contactEmail = clubSnapshot.contactEmail
  clubUser.email = clubSnapshot.email
  clubUser.logoUrl = clubSnapshot.logoUrl
}

/** Clears shared in-memory RSVPs between tests. */
function resetRsvps() {
  rsvps.length = 0
}

/** Clears shared in-memory bookmarks between tests. */
function resetSaved() {
  savedEventIds.length = 0
}

/** Deep-ish snapshot of seed events so mutations can be restored. */
const eventsSnapshot: Event[] = events.map((event) => ({ ...event }))

/** Restores the in-memory events array to its seed values. */
function resetEvents() {
  events.splice(0, events.length, ...eventsSnapshot.map((event) => ({ ...event })))
}

/** Builds a valid future-dated update payload from an existing event. */
function eventInputFrom(event: Event, overrides: Partial<Event> = {}) {
  return {
    title: overrides.title ?? event.title,
    description: overrides.description ?? event.description,
    location: overrides.location ?? event.location,
    date: overrides.date ?? event.date,
    time: overrides.time ?? event.time,
    capacity: overrides.capacity ?? event.capacity,
    category: overrides.category ?? event.category,
  }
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

describe('club profiles', () => {
  beforeEach(() => {
    resetClubProfile()
  })

  it('getClubProfile returns a club by id', async () => {
    const club = await getClubProfile('user-club-1')
    expect(club).toEqual(
      expect.objectContaining({
        id: 'user-club-1',
        name: 'Robotics Club',
        category: 'Academic',
        contactEmail: 'robotics@uottawa.ca',
      }),
    )
  })

  it('getClubProfile returns undefined for an unknown id', async () => {
    await expect(getClubProfile('user-club-missing')).resolves.toBeUndefined()
  })

  it('updateClubProfile updates the in-memory club for clubs', async () => {
    const updated = await updateClubProfile(
      {
        name: 'uOttawa Robotics',
        bio: 'Builders welcome.',
        category: 'Social',
        contactEmail: 'bots@uottawa.ca',
        logoUrl: 'https://example.com/logo.png',
      },
      'club',
    )

    expect(updated.name).toBe('uOttawa Robotics')
    expect(updated.bio).toBe('Builders welcome.')
    expect(updated.category).toBe('Social')
    expect(updated.contactEmail).toBe('bots@uottawa.ca')
    expect(updated.logoUrl).toBe('https://example.com/logo.png')

    const fetched = await getClubProfile('user-club-1')
    expect(fetched?.name).toBe('uOttawa Robotics')
  })

  it('updateClubProfile rejects an empty name', async () => {
    await expect(
      updateClubProfile(
        {
          name: '   ',
          bio: 'Still here',
          category: 'Academic',
          contactEmail: 'robotics@uottawa.ca',
        },
        'club',
      ),
    ).rejects.toThrow('Club name is required')
  })

  it('updateClubProfile rejects a bad email', async () => {
    await expect(
      updateClubProfile(
        {
          name: 'Robotics Club',
          bio: 'Still here',
          category: 'Academic',
          contactEmail: 'not-an-email',
        },
        'club',
      ),
    ).rejects.toThrow('Contact email must look like an email address')
  })

  it('updateClubProfile rejects students', async () => {
    await expect(
      updateClubProfile(
        {
          name: 'Robotics Club',
          bio: 'Still here',
          category: 'Academic',
          contactEmail: 'robotics@uottawa.ca',
        },
        'student',
      ),
    ).rejects.toThrow('Only clubs can update a club profile')
  })
})

describe('club attendee tracking', () => {
  beforeEach(() => {
    resetRsvps()
  })

  it('getAttendeesForEvent returns RSVPs with student names for clubs', async () => {
    const rsvp = await registerForEvent('event-1')
    rsvps.push({
      id: 'rsvp-other',
      eventId: 'event-1',
      userId: 'user-student-2',
      ticketCode: 'TCK-other-1',
      checkedIn: true,
      checkedInAt: '2026-12-02T18:00:00.000Z',
    })

    const attendees = await getAttendeesForEvent('event-1', 'club')

    expect(attendees).toHaveLength(2)
    expect(attendees).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          studentName: 'Maya Chen',
          ticketCode: rsvp.ticketCode,
          checkedIn: false,
          checkedInAt: null,
        }),
        expect.objectContaining({
          studentName: 'Avery Patel',
          ticketCode: 'TCK-other-1',
          checkedIn: true,
        }),
      ]),
    )
  })

  it('getCheckInCounts returns checked-in and total for clubs', async () => {
    await registerForEvent('event-2')
    rsvps.push({
      id: 'rsvp-checked',
      eventId: 'event-2',
      userId: 'user-student-3',
      ticketCode: 'TCK-checked-1',
      checkedIn: true,
      checkedInAt: '2026-12-02T18:30:00.000Z',
    })

    await expect(getCheckInCounts('event-2', 'club')).resolves.toEqual({
      checkedIn: 1,
      total: 2,
    })
  })

  it('getRecentCheckIns returns latest check-ins with student and event names', async () => {
    const first = await registerForEvent('event-1')
    rsvps.push({
      id: 'rsvp-older',
      eventId: 'event-3',
      userId: 'user-student-4',
      ticketCode: 'TCK-older-1',
      checkedIn: true,
      checkedInAt: '2026-12-01T10:00:00.000Z',
    })
    await checkInTicket(first.ticketCode)

    const recent = await getRecentCheckIns(1, 'club')

    expect(recent).toHaveLength(1)
    expect(recent[0]).toEqual(
      expect.objectContaining({
        studentName: 'Maya Chen',
        eventTitle: 'Welcome Mixer',
        ticketCode: first.ticketCode,
      }),
    )
  })

  it('checkInTicket returns the student name', async () => {
    const rsvp = await registerForEvent('event-4')
    const result = await checkInTicket(rsvp.ticketCode)
    expect(result.studentName).toBe('Maya Chen')
    expect(result.checkedIn).toBe(true)
  })

  it('throws a clear error when a student calls club-only helpers', async () => {
    await registerForEvent('event-1')

    await expect(getAttendeesForEvent('event-1', 'student')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getCheckInCounts('event-1', 'student')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getRecentCheckIns(5, 'student')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getAttendeesForEvent('event-1', null)).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
  })
})

describe('getMyEvents', () => {
  beforeEach(() => {
    resetRsvps()
    resetEvents()
  })

  it('returns the current club events with RSVP counts', async () => {
    await registerForEvent('event-1')
    rsvps.push({
      id: 'rsvp-other',
      eventId: 'event-2',
      userId: 'user-student-2',
      ticketCode: 'TCK-other-2',
      checkedIn: false,
      checkedInAt: null,
    })

    const mine = await getMyEvents('club')

    expect(mine.every((event) => event.clubId === clubUser.id)).toBe(true)
    expect(mine.map((event) => event.id).sort()).toEqual([
      'event-1',
      'event-2',
      'event-3',
      'event-5',
    ])
    expect(mine.find((event) => event.id === 'event-1')?.rsvpCount).toBe(1)
    expect(mine.find((event) => event.id === 'event-2')?.rsvpCount).toBe(1)
    expect(mine.find((event) => event.id === 'event-3')?.rsvpCount).toBe(0)
  })

  it('rejects students', async () => {
    await expect(getMyEvents('student')).rejects.toThrow('Only clubs can view their events')
  })
})

describe('updateEvent', () => {
  beforeEach(() => {
    resetRsvps()
    resetEvents()
  })

  it('updates an owned event for clubs', async () => {
    const original = events.find((event) => event.id === 'event-1')
    expect(original).toBeDefined()

    const updated = await updateEvent(
      'event-1',
      eventInputFrom(original!, {
        title: 'Welcome Mixer Remix',
        capacity: 90,
        location: 'UCU 208',
      }),
      'club',
    )

    expect(updated.title).toBe('Welcome Mixer Remix')
    expect(updated.capacity).toBe(90)
    expect(updated.location).toBe('UCU 208')
    expect(await getEventById('event-1')).toEqual(
      expect.objectContaining({
        title: 'Welcome Mixer Remix',
        capacity: 90,
        location: 'UCU 208',
      }),
    )
  })

  it('rejects updates to another club event', async () => {
    const other = events.find((event) => event.id === 'event-4')
    expect(other).toBeDefined()

    await expect(
      updateEvent('event-4', eventInputFrom(other!), 'club'),
    ).rejects.toThrow('Event belongs to another club')
  })

  it('rejects capacity below the current RSVP count', async () => {
    await registerForEvent('event-2')
    rsvps.push({
      id: 'rsvp-extra',
      eventId: 'event-2',
      userId: 'user-student-2',
      ticketCode: 'TCK-extra-2',
      checkedIn: false,
      checkedInAt: null,
    })

    const original = events.find((event) => event.id === 'event-2')
    expect(original).toBeDefined()

    await expect(
      updateEvent('event-2', eventInputFrom(original!, { capacity: 1 }), 'club'),
    ).rejects.toThrow('Capacity cannot be lower than the current RSVP count')
  })

  it('rejects students', async () => {
    const original = events.find((event) => event.id === 'event-1')
    expect(original).toBeDefined()

    await expect(
      updateEvent('event-1', eventInputFrom(original!), 'student'),
    ).rejects.toThrow('Only clubs can update events')
  })
})

describe('deleteEvent', () => {
  beforeEach(() => {
    resetRsvps()
    resetSaved()
    resetEvents()
  })

  it('deletes an owned event for clubs', async () => {
    await deleteEvent('event-3', 'club')

    expect(await getEventById('event-3')).toBeUndefined()
    const mine = await getMyEvents('club')
    expect(mine.some((event) => event.id === 'event-3')).toBe(false)
  })

  it('removes RSVPs and saved bookmarks for the deleted event', async () => {
    await registerForEvent('event-1')
    await toggleSavedEvent('event-1')
    expect(rsvps.some((rsvp) => rsvp.eventId === 'event-1')).toBe(true)
    expect(savedEventIds.includes('event-1')).toBe(true)

    await deleteEvent('event-1', 'club')

    expect(rsvps.some((rsvp) => rsvp.eventId === 'event-1')).toBe(false)
    expect(savedEventIds.includes('event-1')).toBe(false)
    expect(await getEventById('event-1')).toBeUndefined()
  })

  it('rejects deletes for another club event', async () => {
    await expect(deleteEvent('event-4', 'club')).rejects.toThrow(
      'Event belongs to another club',
    )
    expect(await getEventById('event-4')).toBeDefined()
  })

  it('rejects students', async () => {
    await expect(deleteEvent('event-1', 'student')).rejects.toThrow(
      'Only clubs can delete events',
    )
  })
})

describe('createEvent validation', () => {
  beforeEach(() => {
    resetEvents()
  })

  it('rejects a past date', async () => {
    await expect(
      createEvent({
        title: 'Too late',
        description: '',
        location: 'UCU',
        date: '2020-01-01',
        time: '18:00',
        capacity: 10,
        category: 'Social',
      }),
    ).rejects.toThrow('Date cannot be in the past')
  })
})
