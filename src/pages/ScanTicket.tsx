/**
 * Club ticket check-in via manual ticket code (camera scan not built).
 */
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useRole } from '../context/useRole'
import {
  checkInTicket,
  getCheckInCounts,
  getEvents,
  getRecentCheckIns,
  type CheckInCounts,
  type Event,
  type RecentCheckIn,
} from '../lib/api'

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

/** Ticket glyph for the scan frame. */
function TicketIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a1.5 1.5 0 0 0 0 3v1A2.5 2.5 0 0 1 17.5 16h-11A2.5 2.5 0 0 1 4 13.5v-1a1.5 1.5 0 0 0 0-3v-1Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 6v10" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" />
    </svg>
  )
}

/** Check glyph for recent check-ins. */
function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m5 12 5 5 9-10"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Users glyph for the check-in counter. */
function UsersIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

/** Club scan-ticket screen with manual code check-in. */
export function ScanTicket() {
  const { role } = useRole()
  const [events, setEvents] = useState<Event[]>([])
  const [selectedEventId, setSelectedEventId] = useState('')
  const [ticketCode, setTicketCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState<RecentCheckIn[]>([])
  const [counts, setCounts] = useState<CheckInCounts | null>(null)
  const [lastCheckedName, setLastCheckedName] = useState('')

  useEffect(() => {
    if (role !== 'club') return

    Promise.all([getEvents(), getRecentCheckIns(5, role)])
      .then(([list, recentList]) => {
        setEvents(list)
        setRecent(recentList)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load scan data')
      })
  }, [role])

  useEffect(() => {
    if (role !== 'club' || !selectedEventId) {
      return
    }

    getCheckInCounts(selectedEventId, role)
      .then((nextCounts) => {
        setCounts(nextCounts)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load check-in counts')
      })
  }, [role, selectedEventId])

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Checks in an attendee by ticket code and refreshes counts/recent. */
  async function handleCheckIn() {
    const code = ticketCode.trim()
    setError('')
    if (!code) {
      setError('Ticket code is required')
      return
    }

    setSaving(true)
    try {
      const result = await checkInTicket(code)
      const eventId = selectedEventId || result.eventId
      const [nextCounts, nextRecent] = await Promise.all([
        getCheckInCounts(eventId, role),
        getRecentCheckIns(5, role),
      ])
      if (!selectedEventId) {
        setSelectedEventId(result.eventId)
      }
      setCounts(nextCounts)
      setRecent(nextRecent)
      setLastCheckedName(result.studentName)
      setTicketCode('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not check in')
    } finally {
      setSaving(false)
    }
  }

  const selectedEvent = events.find((event) => event.id === selectedEventId)
  const showCounter = Boolean(selectedEventId && counts)

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to="/profile"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          {selectedEvent?.title ?? 'AT THE DOOR'}
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Scan ticket
        </h1>
      </header>

      <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
        <span>Event</span>
        <select
          className="w-full rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)]"
          value={selectedEventId}
          onChange={(e) => {
            setSelectedEventId(e.target.value)
            setLastCheckedName('')
            setCounts(null)
          }}
        >
          <option value="">Select an event</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>
      </label>

      {showCounter && counts && (
        <div className="mt-[18px] flex items-center gap-3 rounded-[17px] bg-[#f5eee9] p-4 text-orange-dark">
          <UsersIcon />
          <div className="text-ink">
            <strong className="block text-sm">
              Checked in: {counts.checkedIn} / {counts.total}
            </strong>
            <span className="mt-0.5 block text-[10px] text-muted">
              {lastCheckedName
                ? `${lastCheckedName} just checked in`
                : 'Attendees at the door'}
            </span>
          </div>
        </div>
      )}

      <div className="relative mt-[18px] grid h-[280px] place-items-center overflow-hidden rounded-[22px] border border-orange bg-linear-to-br from-[#3b3933] to-[#22211e] text-white">
        <span
          className="pointer-events-none absolute inset-[34px] rounded-[22px] border-2 border-orange"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col items-center gap-1.5 px-6 text-center text-[#d3cbc6]">
          <span className="text-orange">
            <TicketIcon />
          </span>
          <strong className="text-sm text-white">Ready to check in</strong>
          <small className="max-w-[190px] text-[10px] text-[#9f9893]">
            Camera scan is not available yet. Enter a ticket code below.
          </small>
        </div>
      </div>

      <div className="mt-[17px]">
        <Input
          label="Ticket code"
          hint="Required"
          value={ticketCode}
          placeholder="Enter ticket code"
          onChange={(e) => setTicketCode(e.target.value)}
        />
      </div>

      {error && <p className="mt-3 text-sm text-[#a34c39]">{error}</p>}

      <Button className="mt-[18px]" disabled={saving} onClick={handleCheckIn}>
        {saving ? 'Checking in...' : 'Check in attendee'}
      </Button>

      <section className="mt-[26px]">
        <div className="mb-1">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            AT THE DOOR
          </span>
          <h2 className="mt-0.5 text-[21px] font-extrabold tracking-[-0.03em] text-ink">
            Recent check-ins
          </h2>
        </div>

        {recent.length === 0 && (
          <p className="mt-3 text-xs text-muted">Checked-in tickets will appear here.</p>
        )}

        {recent.map((item) => (
          <div
            key={`${item.ticketCode}-${item.checkedInAt}`}
            className="flex items-center gap-2.5 border-b border-line py-[11px]"
          >
            <span className="grid size-[30px] place-items-center rounded-full bg-[#e7f3eb] text-[#397350]">
              <CheckIcon />
            </span>
            <div>
              <strong className="block text-[11px] text-ink">{item.studentName}</strong>
              <small className="mt-0.5 block text-[8px] text-muted">{item.eventTitle}</small>
            </div>
          </div>
        ))}
      </section>
    </main>
  )
}
