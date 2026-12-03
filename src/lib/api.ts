/**
 * Async API backed by Supabase. Pages only talk to this file.
 * Role rules (student-only / club-only) are checked here; data rules live in sql/.
 */
import { getCurrentUser } from './currentUser'
import { supabase } from './supabaseClient'
import {
  CURRENT_CLUB_ID,
  CURRENT_STUDENT_ID,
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

/** Sort orders for event browse/search lists. */
export type EventSort = 'soonest' | 'newest' | 'popular'

/** Optional filters and sort for getEvents / searchEvents. */
export type EventQueryOptions = {
  category?: Category
  dateFrom?: string
  dateTo?: string
  location?: string
  hasSpotsLeft?: boolean
  sort?: EventSort
}

/** Optional text and category filters for getClubs. */
export type ClubQueryOptions = {
  query?: string
  category?: Category
}

/** Club row for the browse list, including upcoming event count. */
export type ClubListItem = {
  id: string
  name: string
  category: Category
  bio: string
  logoUrl?: string
  upcomingEventCount: number
}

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

/** Throws a plain Error with the Supabase message when a query failed. */
function check(error: { message: string } | null) {
  if (error) {
    throw new Error(error.message)
  }
}

/** Throws when a non-club tries to use club-only APIs; returns the club user. */
function requireClub(message = 'Only clubs can access attendee check-in data') {
  const user = getCurrentUser()
  if (user?.role !== 'club') {
    throw new Error(message)
  }
  return user
}

/** Throws when a non-student tries to use student-only mutating APIs. */
function requireStudent(message: string) {
  const user = getCurrentUser()
  if (user?.role !== 'student') {
    throw new Error(message)
  }
  return user
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Database row shapes used only inside this file. */
type EventRow = {
  id: string
  club_id: string
  title: string
  description: string
  location: string
  event_date: string
  event_time: string
  capacity: number
  category: Category
  created_at: string
}

type UserRow = {
  id: string
  name: string
  email: string
  role: 'student' | 'club'
  bio: string | null
  category: Category | null
  contact_email: string | null
  logo_url: string | null
}

type RsvpRow = {
  id: string
  event_id: string
  user_id: string
  ticket_code: string
  checkins: { checked_in_at: string } | { checked_in_at: string }[] | null
}

/** Converts an events row to the app's Event shape. */
function toEvent(row: EventRow): Event {
  return {
    id: row.id,
    clubId: row.club_id,
    title: row.title,
    description: row.description,
    location: row.location,
    date: row.event_date,
    time: row.event_time.slice(0, 5),
    capacity: row.capacity,
    category: row.category,
    createdAt: row.created_at,
  }
}

/** Converts a users row to the app's User shape. */
function toUser(row: UserRow): User {
  return { id: row.id, name: row.name, email: row.email, role: row.role }
}

/** Converts a club users row to the app's ClubProfile shape. */
function toClub(row: UserRow): ClubProfile {
  return {
    ...toUser(row),
    bio: row.bio ?? '',
    category: row.category ?? 'Social',
    contactEmail: row.contact_email ?? row.email,
    logoUrl: row.logo_url ?? undefined,
  }
}

/** Converts an rsvps row (with embedded checkin) to the app's Rsvp shape. */
function toRsvp(row: RsvpRow): Rsvp {
  const checkin = Array.isArray(row.checkins) ? row.checkins[0] : row.checkins
  return {
    id: row.id,
    eventId: row.event_id,
    userId: row.user_id,
    ticketCode: row.ticket_code,
    checkedIn: Boolean(checkin),
    checkedInAt: checkin?.checked_in_at ?? null,
  }
}

const RSVP_COLUMNS = 'id, event_id, user_id, ticket_code, checkins(checked_in_at)'

/** Loads every event, soonest first. */
async function loadEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('event_date')
    .order('event_time')
  check(error)
  return (data as EventRow[]).map(toEvent)
}

/** Loads RSVP counts per event id. */
async function loadRsvpCounts(): Promise<Map<string, number>> {
  const { data, error } = await supabase.from('rsvps').select('event_id')
  check(error)
  const counts = new Map<string, number>()
  for (const row of data as { event_id: string }[]) {
    counts.set(row.event_id, (counts.get(row.event_id) ?? 0) + 1)
  }
  return counts
}

/** Loads every club user. */
async function loadClubs(): Promise<ClubProfile[]> {
  const { data, error } = await supabase.from('users').select('*').eq('role', 'club')
  check(error)
  return (data as UserRow[]).map(toClub)
}

/** Loads one event or throws "Event not found". */
async function requireEvent(eventId: string): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .maybeSingle()
  check(error)
  if (!data) {
    throw new Error('Event not found')
  }
  return toEvent(data as EventRow)
}

/** Loads a club-owned event or throws a clear not-found / ownership error. */
async function requireOwnEvent(eventId: string, clubId: string): Promise<Event> {
  const event = await requireEvent(eventId)
  if (event.clubId !== clubId) {
    throw new Error('Event belongs to another club')
  }
  return event
}

/** Counts RSVPs for one event. */
async function rsvpCountFor(eventId: string): Promise<number> {
  const { count, error } = await supabase
    .from('rsvps')
    .select('id', { count: 'exact', head: true })
    .eq('event_id', eventId)
  check(error)
  return count ?? 0
}

/** Loads a student's name by id, or a fallback label. */
async function studentNames(): Promise<Map<string, string>> {
  const { data, error } = await supabase.from('users').select('id, name')
  check(error)
  return new Map((data as { id: string; name: string }[]).map((u) => [u.id, u.name]))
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

/** Returns true when no category filter is set or the event matches it. */
function matchesCategory(event: Event, category?: Category): boolean {
  return !category || event.category === category
}

/** Compares events by date then time, soonest first. */
function compareSoonest(a: Event, b: Event): number {
  return `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
}

/**
 * Filters upcoming events by options, then sorts.
 * Past events are always excluded when options are applied.
 */
function queryEvents(
  source: Event[],
  counts: Map<string, number>,
  options: EventQueryOptions,
): Event[] {
  const today = todayStamp()
  const locationNeedle = options.location?.trim().toLowerCase() ?? ''
  const sort = options.sort ?? 'soonest'
  const taken = (event: Event) => counts.get(event.id) ?? 0

  const filtered = source.filter((event) => {
    if (event.date < today) return false
    if (!matchesCategory(event, options.category)) return false
    if (options.dateFrom && event.date < options.dateFrom) return false
    if (options.dateTo && event.date > options.dateTo) return false
    if (locationNeedle && !event.location.toLowerCase().includes(locationNeedle)) {
      return false
    }
    if (options.hasSpotsLeft && event.capacity - taken(event) <= 0) return false
    return true
  })

  return filtered.slice().sort((a, b) => {
    if (sort === 'newest') {
      return b.createdAt.localeCompare(a.createdAt)
    }
    if (sort === 'popular') {
      const diff = taken(b) - taken(a)
      if (diff !== 0) return diff
      return compareSoonest(a, b)
    }
    return compareSoonest(a, b)
  })
}

/** Returns a user by id, or undefined if missing. */
export async function getUserById(id: string): Promise<User | undefined> {
  const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle()
  check(error)
  return data ? toUser(data as UserRow) : undefined
}

/** Returns the demo student or club user for the given role. */
export async function getUserForRole(role: 'student' | 'club'): Promise<User> {
  const user = await getUserById(role === 'student' ? CURRENT_STUDENT_ID : CURRENT_CLUB_ID)
  if (!user) {
    throw new Error('User not found for role')
  }
  return user
}

/** Returns a club profile by id, or undefined if missing. */
export async function getClubProfile(clubId: string): Promise<ClubProfile | undefined> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', clubId)
    .eq('role', 'club')
    .maybeSingle()
  check(error)
  return data ? toClub(data as UserRow) : undefined
}

/**
 * Returns all clubs with upcoming event counts.
 * Optional text query matches name or bio (case-insensitive); optional category filters exactly.
 * Available to both student and club roles.
 */
export async function getClubs(options?: ClubQueryOptions): Promise<ClubListItem[]> {
  const today = todayStamp()
  const query = options?.query?.trim().toLowerCase() ?? ''
  const category = options?.category
  const [clubs, events] = await Promise.all([loadClubs(), loadEvents()])

  return clubs
    .filter((club) => {
      if (category && club.category !== category) return false
      if (!query) return true
      return `${club.name} ${club.bio}`.toLowerCase().includes(query)
    })
    .map((club) => ({
      id: club.id,
      name: club.name,
      category: club.category,
      bio: club.bio,
      logoUrl: club.logoUrl,
      upcomingEventCount: events.filter(
        (event) => event.clubId === club.id && event.date >= today,
      ).length,
    }))
}

/** Returns the club account for the current club role. */
export async function getClubForCurrentUser(): Promise<ClubProfile> {
  const user = requireClub('Only clubs can load a club profile')
  const club = await getClubProfile(user.id)
  if (!club) {
    throw new Error('Club profile not found')
  }
  return club
}

/**
 * Updates the current club profile (club role only).
 * Requires a non-empty name and a contact email that looks like an email.
 */
export async function updateClubProfile(
  data: UpdateClubProfileInput,
): Promise<ClubProfile> {
  const user = requireClub('Only clubs can update a club profile')

  const name = data.name.trim()
  if (!name) {
    throw new Error('Club name is required')
  }

  const contactEmail = data.contactEmail.trim()
  if (!EMAIL_PATTERN.test(contactEmail)) {
    throw new Error('Contact email must look like an email address')
  }

  const { data: row, error } = await supabase
    .from('users')
    .update({
      name,
      bio: data.bio.trim(),
      category: data.category,
      contact_email: contactEmail,
      logo_url: data.logoUrl?.trim() || null,
    })
    .eq('id', user.id)
    .select('*')
    .single()
  check(error)
  return toClub(row as UserRow)
}

/**
 * Returns events. With no options, returns every event (including past).
 * With options, hides past events and applies filters/sort (default soonest).
 */
export async function getEvents(options?: EventQueryOptions): Promise<Event[]> {
  const events = await loadEvents()
  if (!options) {
    return events
  }
  return queryEvents(events, await loadRsvpCounts(), options)
}

/** Returns open spots for an event (capacity minus RSVPs). */
export async function getSpotsLeft(eventId: string): Promise<number> {
  const event = await requireEvent(eventId)
  return event.capacity - (await rsvpCountFor(eventId))
}

/** Returns one event by id, or undefined if missing. */
export async function getEventById(id: string): Promise<Event | undefined> {
  const { data, error } = await supabase.from('events').select('*').eq('id', id).maybeSingle()
  check(error)
  return data ? toEvent(data as EventRow) : undefined
}

/**
 * Returns events whose title, description, or location match the query.
 * With no options, returns text matches only (including past).
 * With options, hides past events and applies filters/sort (default soonest).
 */
export async function searchEvents(
  query: string,
  options?: EventQueryOptions,
): Promise<Event[]> {
  const q = query.trim().toLowerCase()
  const matched = (await loadEvents()).filter((event) => {
    if (!q) return true
    return `${event.title} ${event.description} ${event.location}`.toLowerCase().includes(q)
  })
  if (!options) {
    return matched
  }
  return queryEvents(matched, await loadRsvpCounts(), options)
}

/** Returns events on a given YYYY-MM-DD date. */
export async function getEventsByDate(date: string): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('event_date', date)
    .order('event_time')
  check(error)
  return (data as EventRow[]).map(toEvent)
}

/** RSVPs the current student, or throws if full or already registered. */
export async function registerForEvent(eventId: string): Promise<Rsvp> {
  const user = requireStudent('Only students can register for events')
  const { data, error } = await supabase.rpc('register_for_event', {
    p_event_id: eventId,
    p_user_id: user.id,
  })
  check(error)
  const row = data as { id: string }
  const { data: full, error: loadError } = await supabase
    .from('rsvps')
    .select(RSVP_COLUMNS)
    .eq('id', row.id)
    .single()
  check(loadError)
  return toRsvp(full as RsvpRow)
}

/** Returns the current student's RSVPs with their events. */
export async function getMyTickets(): Promise<{ rsvp: Rsvp; event: Event }[]> {
  const user = getCurrentUser()
  if (user?.role !== 'student') {
    return []
  }

  const { data, error } = await supabase
    .from('rsvps')
    .select(`${RSVP_COLUMNS}, events(*)`)
    .eq('user_id', user.id)
  check(error)
  return (data as unknown as (RsvpRow & { events: EventRow | null })[]).flatMap((row) =>
    row.events ? [{ rsvp: toRsvp(row), event: toEvent(row.events) }] : [],
  )
}

/**
 * Returns YYYY-MM-DD dates the current student has an RSVP for.
 * Clubs and missing roles get an empty list.
 */
export async function getMyRegisteredDates(): Promise<string[]> {
  const tickets = await getMyTickets()
  return [...new Set(tickets.map((ticket) => ticket.event.date))].sort()
}

/** Adds an event owned by the club user after validating fields. */
export async function createEvent(data: CreateEventInput): Promise<Event> {
  const user = requireClub('Only clubs can create events')
  const validated = validateEventInput(data)
  const { data: row, error } = await supabase
    .from('events')
    .insert({
      club_id: user.id,
      title: validated.title,
      description: validated.description,
      location: validated.location,
      event_date: validated.date,
      event_time: validated.time,
      capacity: validated.capacity,
      category: validated.category,
    })
    .select('*')
    .single()
  check(error)
  return toEvent(row as EventRow)
}

/**
 * Returns the current club's events (upcoming and past) with RSVP counts.
 * Students and missing roles are rejected.
 */
export async function getMyEvents(): Promise<MyEvent[]> {
  const user = requireClub('Only clubs can view their events')
  const [events, counts] = await Promise.all([loadEvents(), loadRsvpCounts()])
  return events
    .filter((event) => event.clubId === user.id)
    .map((event) => ({ ...event, rsvpCount: counts.get(event.id) ?? 0 }))
}

/**
 * Updates a club-owned event after ownership and field checks.
 * Capacity cannot drop below the current RSVP count.
 */
export async function updateEvent(
  eventId: string,
  data: CreateEventInput,
): Promise<Event> {
  const user = requireClub('Only clubs can update events')
  await requireOwnEvent(eventId, user.id)
  const validated = validateEventInput(data)

  if (validated.capacity < (await rsvpCountFor(eventId))) {
    throw new Error('Capacity cannot be lower than the current RSVP count')
  }

  const { data: row, error } = await supabase
    .from('events')
    .update({
      title: validated.title,
      description: validated.description,
      location: validated.location,
      event_date: validated.date,
      event_time: validated.time,
      capacity: validated.capacity,
      category: validated.category,
    })
    .eq('id', eventId)
    .select('*')
    .single()
  check(error)
  return toEvent(row as EventRow)
}

/** Deletes a club-owned event; RSVPs, check-ins and bookmarks cascade in the database. */
export async function deleteEvent(eventId: string): Promise<void> {
  const user = requireClub('Only clubs can delete events')
  await requireOwnEvent(eventId, user.id)
  const { error } = await supabase.from('events').delete().eq('id', eventId)
  check(error)
}

/** Marks a ticket checked in by code. Duplicate check-ins are rejected. */
export async function checkInTicket(code: string): Promise<CheckInResult> {
  requireClub('Only clubs can check in tickets')

  const { data, error } = await supabase.rpc('check_in_ticket', { p_code: code })
  check(error)
  const result = (data as { rsvp_id: string; student_name: string }[])[0]

  const { data: row, error: loadError } = await supabase
    .from('rsvps')
    .select(RSVP_COLUMNS)
    .eq('id', result.rsvp_id)
    .single()
  check(loadError)
  return { ...toRsvp(row as RsvpRow), studentName: result.student_name }
}

/** Returns RSVPs for an event with student names (club only). */
export async function getAttendeesForEvent(eventId: string): Promise<Attendee[]> {
  requireClub()
  await requireEvent(eventId)

  const { data, error } = await supabase
    .from('rsvps')
    .select(RSVP_COLUMNS)
    .eq('event_id', eventId)
    .order('created_at')
  check(error)
  const names = await studentNames()
  return (data as unknown as RsvpRow[]).map((row) => {
    const rsvp = toRsvp(row)
    return {
      studentName: names.get(rsvp.userId) ?? 'Unknown student',
      ticketCode: rsvp.ticketCode,
      checkedIn: rsvp.checkedIn,
      checkedInAt: rsvp.checkedInAt,
    }
  })
}

/** Returns checked-in and total RSVP counts for an event (club only). */
export async function getCheckInCounts(eventId: string): Promise<CheckInCounts> {
  requireClub()
  await requireEvent(eventId)

  const { data, error } = await supabase
    .from('rsvps')
    .select(RSVP_COLUMNS)
    .eq('event_id', eventId)
  check(error)
  const rsvps = (data as unknown as RsvpRow[]).map(toRsvp)
  return {
    checkedIn: rsvps.filter((rsvp) => rsvp.checkedIn).length,
    total: rsvps.length,
  }
}

/** Returns the latest check-ins across events with names (club only). */
export async function getRecentCheckIns(limit: number): Promise<RecentCheckIn[]> {
  requireClub()

  const { data, error } = await supabase
    .from('checkins')
    .select('checked_in_at, rsvps(ticket_code, user_id, events(title))')
    .order('checked_in_at', { ascending: false })
    .limit(Math.max(0, limit))
  check(error)
  const names = await studentNames()
  type Row = {
    checked_in_at: string
    rsvps: { ticket_code: string; user_id: string; events: { title: string } | null } | null
  }
  return (data as unknown as Row[]).flatMap((row) =>
    row.rsvps?.events
      ? [
          {
            studentName: names.get(row.rsvps.user_id) ?? 'Unknown student',
            eventTitle: row.rsvps.events.title,
            checkedInAt: row.checked_in_at,
            ticketCode: row.rsvps.ticket_code,
          },
        ]
      : [],
  )
}

/** Removes the current student's RSVP, freeing a spot. Checked-in tickets stay. */
export async function cancelRegistration(rsvpId: string): Promise<void> {
  const user = requireStudent('Only students can cancel registration')

  const { data, error } = await supabase
    .from('rsvps')
    .select(RSVP_COLUMNS)
    .eq('id', rsvpId)
    .maybeSingle()
  check(error)
  if (!data) {
    throw new Error('RSVP not found')
  }

  const rsvp = toRsvp(data as unknown as RsvpRow)
  if (rsvp.userId !== user.id) {
    throw new Error('RSVP does not belong to the current student')
  }
  if (rsvp.checkedIn) {
    throw new Error('Checked-in tickets cannot be cancelled')
  }

  const { error: deleteError } = await supabase.from('rsvps').delete().eq('id', rsvpId)
  check(deleteError)
}

/** Returns whether the current student has bookmarked this event. */
export async function isEventSaved(eventId: string): Promise<boolean> {
  const user = getCurrentUser()
  if (user?.role !== 'student') {
    return false
  }

  await requireEvent(eventId)
  const { data, error } = await supabase
    .from('saved_events')
    .select('event_id')
    .eq('user_id', user.id)
    .eq('event_id', eventId)
    .maybeSingle()
  check(error)
  return Boolean(data)
}

/** Toggles a bookmark for the current student and returns the new saved state. */
export async function toggleSavedEvent(eventId: string): Promise<boolean> {
  const user = requireStudent('Only students can save events')

  if (await isEventSaved(eventId)) {
    const { error } = await supabase
      .from('saved_events')
      .delete()
      .eq('user_id', user.id)
      .eq('event_id', eventId)
    check(error)
    return false
  }

  const { error } = await supabase
    .from('saved_events')
    .insert({ user_id: user.id, event_id: eventId })
  check(error)
  return true
}

/** Returns bookmarked events for the current student, soonest first. */
export async function getSavedEvents(): Promise<Event[]> {
  const user = getCurrentUser()
  if (user?.role !== 'student') {
    return []
  }

  const { data, error } = await supabase
    .from('saved_events')
    .select('events(*)')
    .eq('user_id', user.id)
  check(error)
  return (data as unknown as { events: EventRow | null }[])
    .flatMap((row) => (row.events ? [toEvent(row.events)] : []))
    .sort(compareSoonest)
}
