/**
 * Club attendees list for one event: search, filter, and manual check-in.
 */
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Input } from '../components/Input'
import { useToast } from '../components/useToast'
import { useRole } from '../context/useRole'
import {
  checkInTicket,
  getAttendeesForEvent,
  getCheckInCounts,
  getEventById,
  type Attendee,
  type CheckInCounts,
  type Event,
} from '../lib/api'

type CheckInFilter = 'All' | 'Checked in' | 'Not checked in'

/** Chevron-left glyph for the back control. */
function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 6 9 12l6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Users glyph for the check-in counter and empty state. */
function UsersIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M3.5 18.5c1.2-2.4 3-3.6 5.5-3.6s4.3 1.2 5.5 3.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14.5 15c2.2 0 3.8 1 4.8 3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Builds two-letter initials from a student name. */
function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Filters attendees by search query and check-in chip. */
function filterAttendees(
  attendees: Attendee[],
  query: string,
  filter: CheckInFilter,
): Attendee[] {
  const q = query.trim().toLowerCase()
  return attendees.filter((attendee) => {
    if (q && !attendee.studentName.toLowerCase().includes(q)) return false
    if (filter === 'Checked in') return attendee.checkedIn
    if (filter === 'Not checked in') return !attendee.checkedIn
    return true
  })
}

/** Club-only attendees screen with search, filters, and manual check-in. */
export function Attendees() {
  const { id } = useParams()
  const { role } = useRole()
  const { showToast } = useToast()
  const [event, setEvent] = useState<Event | null>(null)
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [counts, setCounts] = useState<CheckInCounts>({ checkedIn: 0, total: 0 })
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<CheckInFilter>('All')
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [pending, setPending] = useState<Attendee | null>(null)
  const [checkingIn, setCheckingIn] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id || role !== 'club') return

    Promise.all([
      getEventById(id),
      getAttendeesForEvent(id, role),
      getCheckInCounts(id, role),
    ])
      .then(([found, list, nextCounts]) => {
        if (!found) {
          setNotFound(true)
          setEvent(null)
          setAttendees([])
          setLoading(false)
          return
        }
        setEvent(found)
        setAttendees(list)
        setCounts(nextCounts)
        setNotFound(false)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load attendees')
        setLoading(false)
      })
  }, [id, role])

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Opens confirm when tapping a not-checked-in attendee. */
  function handleAttendeeClick(attendee: Attendee) {
    if (attendee.checkedIn || checkingIn) return
    setPending(attendee)
  }

  /** Confirms manual check-in via ticket code and refreshes the list. */
  async function handleConfirmCheckIn() {
    if (!pending || !id) return
    setCheckingIn(true)
    try {
      const result = await checkInTicket(pending.ticketCode)
      const [list, nextCounts] = await Promise.all([
        getAttendeesForEvent(id, role),
        getCheckInCounts(id, role),
      ])
      setAttendees(list)
      setCounts(nextCounts)
      setPending(null)
      showToast(`${result.studentName} checked in`)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not check in', 'error')
    } finally {
      setCheckingIn(false)
    }
  }

  const visible = filterAttendees(attendees, query, filter)
  const filters: CheckInFilter[] = ['All', 'Checked in', 'Not checked in']

  if (loading) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-muted">Loading...</p>
      </main>
    )
  }

  if (notFound || !event) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-ink">Event not found</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-bold text-orange-dark underline">
          Back to Home
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to={`/event/${event.id}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          {event.title}
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Event attendees
        </h1>
      </header>

      <div className="flex items-center gap-3 rounded-[17px] bg-[#f5eee9] p-4 text-orange-dark">
        <UsersIcon />
        <div className="text-ink">
          <strong className="block text-sm">
            Checked in: {counts.checkedIn} / {counts.total}
          </strong>
          <span className="mt-0.5 block text-[10px] text-muted">
            {counts.total} total RSVPs
          </span>
        </div>
      </div>

      <div className="mt-[15px]">
        <Input
          label="Search attendees"
          hint="Optional"
          value={query}
          placeholder="Search by name"
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="mt-3 mb-2 flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filters.map((option) => {
          const isActive = option === filter
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              className={
                isActive
                  ? 'shrink-0 rounded-full border border-orange bg-linear-to-b from-orange to-orange-dark px-3.5 py-2 text-xs font-bold text-white shadow-[0_8px_18px_rgba(143,63,39,0.16)]'
                  : 'shrink-0 rounded-full border border-orange/40 bg-white px-3.5 py-2 text-xs font-bold text-[#8f4934]'
              }
              onClick={() => setFilter(option)}
            >
              {option}
            </button>
          )
        })}
      </div>

      {error && <p className="mt-3 text-sm text-[#a34c39]">{error}</p>}

      <div className="mt-4">
        {visible.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={28} />}
            message="No attendees found"
            description="Try another search or filter."
          />
        ) : (
          visible.map((attendee) => (
            <button
              key={attendee.ticketCode}
              type="button"
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-2.5 border-b border-line py-3 text-left"
              onClick={() => handleAttendeeClick(attendee)}
            >
              <span className="grid size-[38px] place-items-center rounded-[12px] bg-[#f2e6de] text-[10px] font-extrabold text-orange-dark">
                {initials(attendee.studentName)}
              </span>
              <div className="min-w-0">
                <strong className="block truncate text-[11px] text-ink">
                  {attendee.studentName}
                </strong>
                <small className="mt-0.5 block truncate text-[8px] text-muted">
                  {attendee.ticketCode}
                </small>
              </div>
              <span
                className={
                  attendee.checkedIn
                    ? 'rounded-full bg-[#e7f3eb] px-1.5 py-1 text-[7px] font-bold text-[#397350]'
                    : 'rounded-full bg-[#f0edeb] px-1.5 py-1 text-[7px] font-bold text-[#817a76]'
                }
              >
                {attendee.checkedIn ? 'Checked in' : 'Not checked in'}
              </span>
            </button>
          ))
        )}
      </div>

      <ConfirmDialog
        open={pending !== null}
        title="Check in this attendee?"
        message={
          pending
            ? `Mark ${pending.studentName} as checked in for ${event.title}?`
            : ''
        }
        confirmLabel="Yes, check in"
        cancelLabel="Go back"
        busy={checkingIn}
        onConfirm={handleConfirmCheckIn}
        onCancel={() => {
          if (!checkingIn) setPending(null)
        }}
      />
    </main>
  )
}
