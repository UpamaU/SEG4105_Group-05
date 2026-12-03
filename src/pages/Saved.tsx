/**
 * Bookmarked events list for the current student.
 */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { EventCard } from '../components/EventCard'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import { getSavedEvents, type Event } from '../lib/api'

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

/** Bookmark glyph for the empty state. */
function BookmarkIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Loads saved events soonest first and lists them as EventCards. */
export function Saved() {
  const navigate = useNavigate()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getSavedEvents()
      .then((list) => {
        setEvents(list)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load saved events')
        setLoading(false)
        finishRefresh(err)
      })
  }, [refreshKey, finishRefresh])

  /** Drops an unsaved event from the local list without a full refetch. */
  function handleSavedChange(eventId: string, saved: boolean) {
    if (saved) return
    setEvents((current) => current.filter((event) => event.id !== eventId))
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          className="flex items-center gap-1.5 text-sm font-bold text-ink"
          onClick={() => navigate(-1)}
        >
          <BackIcon /> Back
        </button>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </div>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          BOOKMARKS
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">Saved</h1>
      </header>

      {loading && <p className="text-sm text-muted">Loading...</p>}

      {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}

      {!loading && !error && events.length === 0 && (
        <EmptyState
          icon={<BookmarkIcon />}
          message="No saved events yet"
          description="Tap the bookmark on any event to save it for later."
          actionLabel="Browse events"
          onAction={() => navigate('/home')}
        />
      )}

      {!loading && !error && events.length > 0 && (
        <ul className="grid gap-2.5">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard
                event={event}
                onSavedChange={(saved) => handleSavedChange(event.id, saved)}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
