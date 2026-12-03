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

/** Student used as the current user for RSVPs and tickets. */
export const studentUser: User = {
  id: 'user-student-1',
  name: 'Maya Chen',
  email: 'maya.chen@uottawa.ca',
  role: 'student',
}

/** Extra mock students so the attendees list has names beyond the current user. */
export const extraStudents: User[] = [
  {
    id: 'user-student-2',
    name: 'Avery Patel',
    email: 'avery.patel@uottawa.ca',
    role: 'student',
  },
  {
    id: 'user-student-3',
    name: 'Jordan Lee',
    email: 'jordan.lee@uottawa.ca',
    role: 'student',
  },
  {
    id: 'user-student-4',
    name: 'Sofia Martin',
    email: 'sofia.martin@uottawa.ca',
    role: 'student',
  },
  {
    id: 'user-student-5',
    name: 'Ethan Nguyen',
    email: 'ethan.nguyen@uottawa.ca',
    role: 'student',
  },
]

/** Club organizer used when creating events (current club account). */
export const clubUser: ClubProfile = {
  id: 'user-club-1',
  name: 'Robotics Club',
  email: 'robotics@uottawa.ca',
  role: 'club',
  bio: 'We bring curious builders together through friendly robotics workshops, challenges, and social events.',
  category: 'Academic',
  contactEmail: 'robotics@uottawa.ca',
  logoUrl: undefined,
}

/** Extra mock clubs so events can belong to different organizers. */
export const extraClubs: ClubProfile[] = [
  {
    id: 'user-club-2',
    name: 'Gee-Gees Run Club',
    email: 'run@uottawa.ca',
    role: 'club',
    bio: 'Social runs for every pace. Lace up and join us around campus.',
    category: 'Sports',
    contactEmail: 'run@uottawa.ca',
    logoUrl: undefined,
  },
  {
    id: 'user-club-3',
    name: 'Creative Collective',
    email: 'creative@uottawa.ca',
    role: 'club',
    bio: 'Student art, design, and performance across campus.',
    category: 'Arts',
    contactEmail: 'creative@uottawa.ca',
    logoUrl: undefined,
  },
  {
    id: 'user-club-4',
    name: 'Career Launch Society',
    email: 'career@uottawa.ca',
    role: 'club',
    bio: 'Resume clinics, industry panels, and networking nights for every major.',
    category: 'Career',
    contactEmail: 'career@uottawa.ca',
    logoUrl: undefined,
  },
]

/** All club profiles, including the current club account. */
export const clubs: ClubProfile[] = [clubUser, ...extraClubs]

export const users: User[] = [studentUser, ...extraStudents, ...clubs]

/** Six sample campus events with mixed dates, places, sizes, and clubs. */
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
    createdAt: '2026-11-01T10:00:00.000Z',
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
    createdAt: '2026-11-10T14:00:00.000Z',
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
    createdAt: '2026-11-15T09:00:00.000Z',
  },
  {
    id: 'event-4',
    title: 'Campus 5K',
    description: 'Casual run around campus. All paces welcome.',
    date: '2026-11-20',
    time: '09:00',
    location: 'Tabaret Lawn',
    capacity: 200,
    clubId: 'user-club-2',
    category: 'Sports',
    createdAt: '2026-10-01T12:00:00.000Z',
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
    createdAt: '2026-11-20T16:00:00.000Z',
  },
  {
    id: 'event-6',
    title: 'Winter Showcase',
    description: 'Demos, posters, and a small awards ceremony.',
    date: '2027-01-15',
    time: '16:00',
    location: 'CRX C140',
    capacity: 60,
    clubId: 'user-club-3',
    category: 'Arts',
    createdAt: '2026-11-25T11:00:00.000Z',
  },
  {
    id: 'event-7',
    title: 'Alumni Networking Night',
    description: 'Meet grads working in tech, policy, and consulting.',
    date: '2026-12-18',
    time: '18:30',
    location: 'Desmarais 12102',
    capacity: 90,
    clubId: 'user-club-4',
    category: 'Career',
    createdAt: '2026-11-28T13:00:00.000Z',
  },
]

/**
 * Seed RSVPs on Board Game Night so clubs see attendees and recent check-ins
 * on first load. registerForEvent / checkInTicket still mutate this array.
 */
export const rsvps: Rsvp[] = [
  {
    id: 'rsvp-seed-1',
    eventId: 'event-5',
    userId: 'user-student-2',
    ticketCode: 'TCK-event-5-seed-1',
    checkedIn: true,
    checkedInAt: '2026-12-02T19:12:00.000Z',
  },
  {
    id: 'rsvp-seed-2',
    eventId: 'event-5',
    userId: 'user-student-3',
    ticketCode: 'TCK-event-5-seed-2',
    checkedIn: true,
    checkedInAt: '2026-12-02T19:18:00.000Z',
  },
  {
    id: 'rsvp-seed-3',
    eventId: 'event-5',
    userId: 'user-student-4',
    ticketCode: 'TCK-event-5-seed-3',
    checkedIn: false,
    checkedInAt: null,
  },
  {
    id: 'rsvp-seed-4',
    eventId: 'event-5',
    userId: 'user-student-5',
    ticketCode: 'TCK-event-5-seed-4',
    checkedIn: false,
    checkedInAt: null,
  },
]

/** Event ids bookmarked by the current student; toggleSavedEvent mutates this. */
export const savedEventIds: string[] = []
