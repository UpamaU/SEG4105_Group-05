/**
 * Club-only list of owned events with Upcoming / Past tabs and manage actions.
 */
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import { useToast } from '../components/useToast'
import { useRole } from '../context/useRole'
import { deleteEvent, getMyEvents, type MyEvent } from '../lib/api'

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Formats YYYY-MM-DD into a readable weekday date. */
function formatDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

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

/** Calendar glyph for empty tabs. */
function CalendarIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Users glyph for RSVP counts. */
function UsersIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M3.5 18.5c1.2-2.4 3-3.6 5.5-3.6s4.3 1.2 5.5 3.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Pencil glyph for Edit. */
function EditIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="m13.5 6.5 3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Trash glyph for Delete. */
function DeleteIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 7h14M10 11v6M14 11v6M8 7l1-2h6l1 2M9 7v12a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Club My Events list with upcoming/past tabs and edit/delete actions. */
export function MyEvents() {
  const { role } = useRole()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [events, setEvents] = useState<MyEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [pendingDelete, setPendingDelete] = useState<MyEvent | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (role !== 'club') return

    getMyEvents(role)
      .then((list) => {
        setEvents(list)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load events')
        setLoading(false)
        finishRefresh(err)
      })
  }, [role, refreshKey, finishRefresh])

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Deletes the pending event after confirm and refreshes the list. */
  async function handleDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteEvent(pendingDelete.id, role)
      setEvents((current) => current.filter((item) => item.id !== pendingDelete.id))
      setPendingDelete(null)
      showToast('Event deleted')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete event', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const today = todayStamp()
  const visible = events.filter((event) =>
    tab === 'upcoming' ? event.date >= today : event.date < today,
  )

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          className="flex items-center gap-1.5 text-sm font-bold text-ink"
          onClick={() => navigate('/profile')}
        >
          <BackIcon /> Back
        </button>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </div>

      <header className="mb-5 flex items-end justify-between gap-3">
        <div>
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            CLUB TOOLS
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
            My events
          </h1>
        </div>
        <Link
          to="/create-event"
          className="inline-flex items-center gap-1 rounded-[11px] border border-orange/40 bg-white px-2.5 py-2 text-[11px] font-bold text-orange-dark"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
          </svg>
          Create
        </Link>
      </header>

      <div className="mb-5 grid grid-cols-2 gap-0.5 rounded-[13px] border border-orange/25 bg-[#efefec] p-0.5">
        <button
          type="button"
          className={`rounded-[10px] px-2 py-2 text-[11px] font-bold ${
            tab === 'upcoming'
              ? 'bg-white text-orange-dark shadow-[inset_0_0_0_1px_rgba(196,93,60,0.45),0_3px_10px_rgba(99,59,46,0.07)]'
              : 'text-muted'
          }`}
          onClick={() => setTab('upcoming')}
        >
          Upcoming
        </button>
        <button
          type="button"
          className={`rounded-[10px] px-2 py-2 text-[11px] font-bold ${
            tab === 'past'
              ? 'bg-white text-orange-dark shadow-[inset_0_0_0_1px_rgba(196,93,60,0.45),0_3px_10px_rgba(99,59,46,0.07)]'
              : 'text-muted'
          }`}
          onClick={() => setTab('past')}
        >
          Past
        </button>
      </div>

      {loading && <p className="text-sm text-muted">Loading...</p>}
      {!loading && error && <p className="text-sm text-[#a34c39]">{error}</p>}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          icon={<CalendarIcon />}
          message={tab === 'past' ? 'No past events' : 'No upcoming events'}
          description={`Your ${tab} events will appear here.`}
          actionLabel={tab === 'upcoming' ? 'Create event' : undefined}
          onAction={tab === 'upcoming' ? () => navigate('/create-event') : undefined}
        />
      )}

      {!loading && !error && visible.length > 0 && (
        <ul className="divide-y divide-orange/20">
          {visible.map((event) => (
            <li key={event.id} className="flex items-center justify-between gap-2.5 py-3.5">
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-xs text-ink">{event.title}</strong>
                <small className="mt-1 block text-[10px] text-muted">
                  {formatDate(event.date)} · {event.time}
                </small>
                <span className="mt-1.5 flex items-center gap-1 text-[10px] text-muted">
                  <span className="text-orange">
                    <UsersIcon />
                  </span>
                  {event.rsvpCount} / {event.capacity} RSVPs
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Link
                  to={`/event/${event.id}/attendees`}
                  className="rounded-[10px] border border-orange/35 bg-white px-2 py-1.5 text-[10px] font-bold text-orange-dark"
                >
                  Attendees
                </Link>
                <Link
                  to={`/event/${event.id}/edit`}
                  aria-label="Edit event"
                  className="grid size-8 place-items-center rounded-[10px] border border-orange/35 bg-white text-orange-dark"
                >
                  <EditIcon />
                </Link>
                <button
                  type="button"
                  aria-label="Delete event"
                  className="grid size-8 place-items-center rounded-[10px] border border-orange/35 bg-white text-[#a34c39]"
                  onClick={() => setPendingDelete(event)}
                >
                  <DeleteIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this event?"
        message="This event will be removed from your club profile. This action cannot be undone."
        confirmLabel="Yes, delete event"
        cancelLabel="Go back"
        destructive
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  )
}
