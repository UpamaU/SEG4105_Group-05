/**
 * Unit tests for mock API helpers: cancelRegistration, saved events, category filters,
 * date/location/spots filters, sort orders, club browse (getClubs), club profiles,
 * club attendee / check-in helpers, club event management, student registered dates,
 * and role enforcement via getCurrentUser.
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
  getClubs,
  getEvents,
  getEventById,
  getMyEvents,
  getMyRegisteredDates,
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
import { setCurrentRole } from './currentUser'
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
    setCurrentRole('student')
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
    setCurrentRole('club')
    await checkInTicket(rsvp.ticketCode)
    setCurrentRole('student')

    await expect(cancelRegistration(rsvp.id)).rejects.toThrow(
      'Checked-in tickets cannot be cancelled',
    )
    expect(rsvps.some((item) => item.id === rsvp.id)).toBe(true)
  })
})

describe('getMyRegisteredDates', () => {
  beforeEach(() => {
    resetRsvps()
    setCurrentRole('student')
  })

  it('returns an empty list when the student has no registrations', async () => {
    await expect(getMyRegisteredDates()).resolves.toEqual([])
  })

  it('returns the event date when the student is registered', async () => {
    await registerForEvent('event-1')

    await expect(getMyRegisteredDates()).resolves.toEqual(['2026-12-04'])
  })

  it('removes the date after the student cancels registration', async () => {
    const rsvp = await registerForEvent('event-2')
    expect(await getMyRegisteredDates()).toEqual(['2026-12-08'])

    await cancelRegistration(rsvp.id)

    await expect(getMyRegisteredDates()).resolves.toEqual([])
  })

  it('returns an empty list for the club role', async () => {
    await registerForEvent('event-1')
    setCurrentRole('club')

    await expect(getMyRegisteredDates()).resolves.toEqual([])
  })
})

describe('saved events', () => {
  beforeEach(() => {
    resetSaved()
    setCurrentRole('student')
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

describe('role enforcement', () => {
  beforeEach(() => {
    resetRsvps()
    resetSaved()
    resetEvents()
  })

  it('rejects club calls to registerForEvent, cancelRegistration, and toggleSavedEvent', async () => {
    setCurrentRole('student')
    const rsvp = await registerForEvent('event-1')

    setCurrentRole('club')
    await expect(registerForEvent('event-2')).rejects.toThrow(
      'Only students can register for events',
    )
    await expect(cancelRegistration(rsvp.id)).rejects.toThrow(
      'Only students can cancel registration',
    )
    await expect(toggleSavedEvent('event-2')).rejects.toThrow('Only students can save events')
  })

  it('returns empty student lists and false isEventSaved for clubs', async () => {
    setCurrentRole('student')
    await registerForEvent('event-1')
    await toggleSavedEvent('event-2')

    setCurrentRole('club')
    await expect(getMyTickets()).resolves.toEqual([])
    await expect(getSavedEvents()).resolves.toEqual([])
    await expect(getMyRegisteredDates()).resolves.toEqual([])
    await expect(isEventSaved('event-2')).resolves.toBe(false)
  })

  it('rejects students from club-only functions', async () => {
    setCurrentRole('student')

    await expect(getMyEvents()).rejects.toThrow('Only clubs can view their events')
    await expect(
      updateClubProfile({
        name: 'Robotics Club',
        bio: 'Still here',
        category: 'Academic',
        contactEmail: 'robotics@uottawa.ca',
      }),
    ).rejects.toThrow('Only clubs can update a club profile')
    await expect(getAttendeesForEvent('event-1')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getCheckInCounts('event-1')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getRecentCheckIns(5)).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(checkInTicket('TCK-missing')).rejects.toThrow('Only clubs can check in tickets')
    await expect(
      createEvent({
        title: 'Nope',
        description: '',
        location: 'UCU',
        date: '2027-06-01',
        time: '18:00',
        capacity: 10,
        category: 'Social',
      }),
    ).rejects.toThrow('Only clubs can create events')

    const original = events.find((event) => event.id === 'event-1')
    expect(original).toBeDefined()
    await expect(updateEvent('event-1', eventInputFrom(original!))).rejects.toThrow(
      'Only clubs can update events',
    )
    await expect(deleteEvent('event-1')).rejects.toThrow('Only clubs can delete events')
  })
})

describe('getEvents category filter', () => {
  it('returns only events in the matching category', async () => {
    const result = await getEvents({ category: 'Academic' })
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((event) => event.category === 'Academic')).toBe(true)
  })

  it('returns every event when no options are provided (All)', async () => {
    const result = await getEvents()
    expect(result).toHaveLength(events.length)
  })

  it('returns an empty list when no events match the category', async () => {
    // Seed Sports events are all in the past, so options hide them.
    const result = await getEvents({ category: 'Sports' })
    expect(result).toEqual([])
  })
})

describe('searchEvents category filter', () => {
  it('returns only matching-category events for a query', async () => {
    const result = await searchEvents('night', { category: 'Social' })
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
    const result = await searchEvents('mixer', { category: 'Sports' })
    expect(result).toEqual([])
  })
})

describe('getEvents filters and sort', () => {
  beforeEach(() => {
    resetEvents()
    resetRsvps()
  })

  it('filters by date range (inclusive)', async () => {
    const result = await getEvents({ dateFrom: '2026-12-04', dateTo: '2026-12-08' })
    expect(result.map((event) => event.title)).toEqual([
      'Welcome Mixer',
      'Robotics Workshop',
    ])
  })

  it('filters by location substring (case-insensitive)', async () => {
    const result = await getEvents({ location: 'stem' })
    expect(result).toHaveLength(1)
    expect(result[0]?.title).toBe('Robotics Workshop')
  })

  it('filters to events that still have spots left', async () => {
    const workshop = events.find((event) => event.id === 'event-2')
    expect(workshop).toBeDefined()
    workshop!.capacity = 1
    rsvps.push({
      id: 'rsvp-full-1',
      eventId: 'event-2',
      userId: 'user-student-2',
      ticketCode: 'TCK-event-2-full',
      checkedIn: false,
      checkedInAt: null,
    })

    const result = await getEvents({ hasSpotsLeft: true })
    expect(result.every((event) => event.id !== 'event-2')).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('sorts by soonest (default)', async () => {
    const result = await getEvents({ sort: 'soonest' })
    expect(result.map((event) => event.title)).toEqual([
      'Board Game Night',
      'Welcome Mixer',
      'Robotics Workshop',
      'Late Night Study Hall',
      'Alumni Networking Night',
      'Winter Showcase',
    ])
  })

  it('sorts by newest createdAt', async () => {
    const result = await getEvents({ sort: 'newest' })
    expect(result.map((event) => event.title)).toEqual([
      'Alumni Networking Night',
      'Winter Showcase',
      'Board Game Night',
      'Late Night Study Hall',
      'Robotics Workshop',
      'Welcome Mixer',
    ])
  })

  it('sorts by popular RSVP count, ties broken by soonest', async () => {
    rsvps.push(
      {
        id: 'rsvp-pop-1',
        eventId: 'event-1',
        userId: 'user-student-2',
        ticketCode: 'TCK-event-1-pop-1',
        checkedIn: false,
        checkedInAt: null,
      },
      {
        id: 'rsvp-pop-2',
        eventId: 'event-1',
        userId: 'user-student-3',
        ticketCode: 'TCK-event-1-pop-2',
        checkedIn: false,
        checkedInAt: null,
      },
      {
        id: 'rsvp-pop-3',
        eventId: 'event-5',
        userId: 'user-student-4',
        ticketCode: 'TCK-event-5-pop-1',
        checkedIn: false,
        checkedInAt: null,
      },
    )

    const result = await getEvents({ sort: 'popular' })
    expect(result[0]?.title).toBe('Welcome Mixer')
    expect(result[1]?.title).toBe('Board Game Night')
    expect(result.slice(2).map((event) => event.title)).toEqual([
      'Robotics Workshop',
      'Late Night Study Hall',
      'Alumni Networking Night',
      'Winter Showcase',
    ])
  })

  it('combines filters with a category', async () => {
    const result = await getEvents({
      category: 'Academic',
      dateFrom: '2026-12-01',
      dateTo: '2026-12-10',
      location: 'STEM',
      sort: 'soonest',
    })
    expect(result).toHaveLength(1)
    expect(result[0]?.title).toBe('Robotics Workshop')
  })

  it('hides past events when options are passed', async () => {
    const withOptions = await getEvents({ sort: 'soonest' })
    const all = await getEvents()
    expect(withOptions.some((event) => event.id === 'event-4')).toBe(false)
    expect(all.some((event) => event.id === 'event-4')).toBe(true)
    expect(withOptions.length).toBeLessThan(all.length)
  })
})

describe('searchEvents filters and sort', () => {
  beforeEach(() => {
    resetEvents()
    resetRsvps()
  })

  it('applies location filter on top of the text query', async () => {
    const result = await searchEvents('night', { location: 'SITE' })
    expect(result).toHaveLength(1)
    expect(result[0]?.title).toBe('Board Game Night')
  })

  it('combines text query, category, and sort', async () => {
    const result = await searchEvents('night', {
      category: 'Academic',
      sort: 'newest',
    })
    expect(result).toHaveLength(1)
    expect(result[0]?.title).toBe('Late Night Study Hall')
  })
})

describe('getClubs', () => {
  beforeEach(() => {
    resetEvents()
    setCurrentRole('student')
  })

  it('returns all clubs with name, category, bio, and logoUrl', async () => {
    const result = await getClubs()
    expect(result.length).toBeGreaterThanOrEqual(4)
    expect(result.map((club) => club.name)).toEqual(
      expect.arrayContaining([
        'Robotics Club',
        'Gee-Gees Run Club',
        'Creative Collective',
        'Career Launch Society',
      ]),
    )
    expect(new Set(result.map((club) => club.category)).size).toBeGreaterThanOrEqual(4)
    for (const club of result) {
      expect(club).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          category: expect.any(String),
          bio: expect.any(String),
          upcomingEventCount: expect.any(Number),
        }),
      )
    }
  })

  it('filters by text query against name or bio (case-insensitive)', async () => {
    const byName = await getClubs({ query: 'robotics' })
    expect(byName).toHaveLength(1)
    expect(byName[0]?.name).toBe('Robotics Club')

    const byBio = await getClubs({ query: 'RESUME CLINICS' })
    expect(byBio).toHaveLength(1)
    expect(byBio[0]?.name).toBe('Career Launch Society')
  })

  it('filters by category', async () => {
    const result = await getClubs({ category: 'Arts' })
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('Creative Collective')
  })

  it('returns an empty list when nothing matches', async () => {
    await expect(getClubs({ query: 'zzzz-no-club' })).resolves.toEqual([])
    await expect(
      getClubs({ query: 'robotics', category: 'Sports' }),
    ).resolves.toEqual([])
  })

  it('includes the upcoming event count per club', async () => {
    const result = await getClubs()
    const byId = Object.fromEntries(result.map((club) => [club.id, club]))

    expect(byId['user-club-1']?.upcomingEventCount).toBe(4)
    expect(byId['user-club-2']?.upcomingEventCount).toBe(0)
    expect(byId['user-club-3']?.upcomingEventCount).toBe(1)
    expect(byId['user-club-4']?.upcomingEventCount).toBe(1)
  })

  it('works for both student and club roles', async () => {
    setCurrentRole('student')
    await expect(getClubs()).resolves.toHaveLength(4)

    setCurrentRole('club')
    await expect(getClubs()).resolves.toHaveLength(4)
  })
})

describe('club profiles', () => {
  beforeEach(() => {
    resetClubProfile()
    setCurrentRole('club')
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
    const updated = await updateClubProfile({
      name: 'uOttawa Robotics',
      bio: 'Builders welcome.',
      category: 'Social',
      contactEmail: 'bots@uottawa.ca',
      logoUrl: 'https://example.com/logo.png',
    })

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
      updateClubProfile({
        name: '   ',
        bio: 'Still here',
        category: 'Academic',
        contactEmail: 'robotics@uottawa.ca',
      }),
    ).rejects.toThrow('Club name is required')
  })

  it('updateClubProfile rejects a bad email', async () => {
    await expect(
      updateClubProfile({
        name: 'Robotics Club',
        bio: 'Still here',
        category: 'Academic',
        contactEmail: 'not-an-email',
      }),
    ).rejects.toThrow('Contact email must look like an email address')
  })

  it('updateClubProfile rejects students', async () => {
    setCurrentRole('student')
    await expect(
      updateClubProfile({
        name: 'Robotics Club',
        bio: 'Still here',
        category: 'Academic',
        contactEmail: 'robotics@uottawa.ca',
      }),
    ).rejects.toThrow('Only clubs can update a club profile')
  })
})

describe('club attendee tracking', () => {
  beforeEach(() => {
    resetRsvps()
    setCurrentRole('student')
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

    setCurrentRole('club')
    const attendees = await getAttendeesForEvent('event-1')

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

    setCurrentRole('club')
    await expect(getCheckInCounts('event-2')).resolves.toEqual({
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
    setCurrentRole('club')
    await checkInTicket(first.ticketCode)

    const recent = await getRecentCheckIns(1)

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
    setCurrentRole('club')
    const result = await checkInTicket(rsvp.ticketCode)
    expect(result.studentName).toBe('Maya Chen')
    expect(result.checkedIn).toBe(true)
  })

  it('throws a clear error when a student calls club-only helpers', async () => {
    await registerForEvent('event-1')

    await expect(getAttendeesForEvent('event-1')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getCheckInCounts('event-1')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
    await expect(getRecentCheckIns(5)).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )

    setCurrentRole(null)
    await expect(getAttendeesForEvent('event-1')).rejects.toThrow(
      'Only clubs can access attendee check-in data',
    )
  })
})

describe('getMyEvents', () => {
  beforeEach(() => {
    resetRsvps()
    resetEvents()
    setCurrentRole('student')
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

    setCurrentRole('club')
    const mine = await getMyEvents()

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
    await expect(getMyEvents()).rejects.toThrow('Only clubs can view their events')
  })
})

describe('updateEvent', () => {
  beforeEach(() => {
    resetRsvps()
    resetEvents()
    setCurrentRole('club')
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

    await expect(updateEvent('event-4', eventInputFrom(other!))).rejects.toThrow(
      'Event belongs to another club',
    )
  })

  it('rejects capacity below the current RSVP count', async () => {
    setCurrentRole('student')
    await registerForEvent('event-2')
    rsvps.push({
      id: 'rsvp-extra',
      eventId: 'event-2',
      userId: 'user-student-2',
      ticketCode: 'TCK-extra-2',
      checkedIn: false,
      checkedInAt: null,
    })

    setCurrentRole('club')
    const original = events.find((event) => event.id === 'event-2')
    expect(original).toBeDefined()

    await expect(
      updateEvent('event-2', eventInputFrom(original!, { capacity: 1 })),
    ).rejects.toThrow('Capacity cannot be lower than the current RSVP count')
  })

  it('rejects students', async () => {
    setCurrentRole('student')
    const original = events.find((event) => event.id === 'event-1')
    expect(original).toBeDefined()

    await expect(updateEvent('event-1', eventInputFrom(original!))).rejects.toThrow(
      'Only clubs can update events',
    )
  })
})

describe('deleteEvent', () => {
  beforeEach(() => {
    resetRsvps()
    resetSaved()
    resetEvents()
  })

  it('deletes an owned event for clubs', async () => {
    setCurrentRole('club')
    await deleteEvent('event-3')

    expect(await getEventById('event-3')).toBeUndefined()
    const mine = await getMyEvents()
    expect(mine.some((event) => event.id === 'event-3')).toBe(false)
  })

  it('removes RSVPs and saved bookmarks for the deleted event', async () => {
    setCurrentRole('student')
    await registerForEvent('event-1')
    await toggleSavedEvent('event-1')
    expect(rsvps.some((rsvp) => rsvp.eventId === 'event-1')).toBe(true)
    expect(savedEventIds.includes('event-1')).toBe(true)

    setCurrentRole('club')
    await deleteEvent('event-1')

    expect(rsvps.some((rsvp) => rsvp.eventId === 'event-1')).toBe(false)
    expect(savedEventIds.includes('event-1')).toBe(false)
    expect(await getEventById('event-1')).toBeUndefined()
  })

  it('rejects deletes for another club event', async () => {
    setCurrentRole('club')
    await expect(deleteEvent('event-4')).rejects.toThrow('Event belongs to another club')
    expect(await getEventById('event-4')).toBeDefined()
  })

  it('rejects students', async () => {
    setCurrentRole('student')
    await expect(deleteEvent('event-1')).rejects.toThrow('Only clubs can delete events')
  })
})

describe('createEvent validation', () => {
  beforeEach(() => {
    resetEvents()
    setCurrentRole('club')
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

  it('sets createdAt to now on success', async () => {
    const before = Date.now()
    const event = await createEvent({
      title: 'Fresh Meetup',
      description: 'Just created',
      location: 'UCU',
      date: '2027-06-01',
      time: '18:00',
      capacity: 10,
      category: 'Social',
    })
    const after = Date.now()
    const createdAt = Date.parse(event.createdAt)
    expect(createdAt).toBeGreaterThanOrEqual(before)
    expect(createdAt).toBeLessThanOrEqual(after)
  })
})
