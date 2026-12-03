/**
 * In-memory fake users, events, and RSVPs for the MVP.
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

/** Student used as the current user for RSVPs and tickets. */
export const studentUser: User = {
  id: 'user-student-1',
  name: 'Maya Chen',
  email: 'maya.chen@uottawa.ca',
  role: 'student',
}

/** Club organizer used when creating events. */
export const clubUser: User = {
  id: 'user-club-1',
  name: 'Robotics Club',
  email: 'robotics@uottawa.ca',
  role: 'club',
}

export const users: User[] = [studentUser, clubUser]

/** Six sample campus events with mixed dates, places, sizes, and categories. */
export const events: Event[] = [
  {
    id: 'event-1',
    title: 'Welcome Mixer',
    description: 'Meet other students and club execs over snacks.',
    date: '2026-12-04',
    time: '18:00',
    location: 'UCU Agora',
    capacity: 80,
    clubId: clubUser.id,
    category: 'Social',
  },
  {
    id: 'event-2',
    title: 'Robotics Workshop',
    description: 'Build a line-following bot in one evening.',
    date: '2026-12-08',
    time: '17:30',
    location: 'STEM 011',
    capacity: 24,
    clubId: clubUser.id,
    category: 'Academic',
  },
  {
    id: 'event-3',
    title: 'Late Night Study Hall',
    description: 'Quiet rooms, coffee, and exam-week support.',
    date: '2026-12-12',
    time: '20:00',
    location: 'Morisset Library',
    capacity: 120,
    clubId: clubUser.id,
    category: 'Academic',
  },
  {
    id: 'event-4',
    title: 'Campus 5K',
    description: 'Casual run around campus. All paces welcome.',
    date: '2026-11-20',
    time: '09:00',
    location: 'Tabaret Lawn',
    capacity: 200,
    clubId: clubUser.id,
    category: 'Sports',
  },
  {
    id: 'event-5',
    title: 'Board Game Night',
    description: 'Bring a game or join a table already set up.',
    date: '2026-12-02',
    time: '19:00',
    location: 'SITE C0136',
    capacity: 40,
    clubId: clubUser.id,
    category: 'Social',
  },
  {
    id: 'event-6',
    title: 'Winter Showcase',
    description: 'Demos, posters, and a small awards ceremony.',
    date: '2027-01-15',
    time: '16:00',
    location: 'CRX C140',
    capacity: 60,
    clubId: clubUser.id,
    category: 'Arts',
  },
]

/** Starts empty; registerForEvent and checkInTicket fill this in. */
export const rsvps: Rsvp[] = []

/** Event ids bookmarked by the current student; toggleSavedEvent mutates this. */
export const savedEventIds: string[] = []
