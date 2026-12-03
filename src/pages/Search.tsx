/**
 * Search tab: filter events by title, description, or location.
 */
import { useEffect, useState } from 'react'
import {
  CategoryChips,
  type CategoryFilter,
} from '../components/CategoryChips'
import { EmptyState } from '../components/EmptyState'
import { EventCard } from '../components/EventCard'
import { RefreshButton } from '../components/RefreshButton'
import { Skeleton } from '../components/Skeleton'
import { usePageRefresh } from '../components/usePageRefresh'
import { getEvents, searchEvents, type Category, type Event } from '../lib/api'

/** Converts the chip selection into an optional API category filter. */
function categoryParam(filter: CategoryFilter): Category | undefined {
  return filter === 'All' ? undefined : filter
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Magnifying-glass glyph for the search field and empty state. */
function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.15" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    </svg>
  )
}

/** Searches as the user types, or lists upcoming events when the query is empty. */
export function Search() {
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const trimmed = query.trim()
    const filter = categoryParam(category)
    const request =
      trimmed === '' ? getEvents(filter) : searchEvents(query, filter)
    request
      .then((list) => {
        const today = todayStamp()
        const shown =
          trimmed === '' ? list.filter((event) => event.date >= today) : list
        setEvents(shown)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load events')
        setLoading(false)
        finishRefresh(err)
      })
  }, [query, category, refreshKey, finishRefresh])

  /** Updates the category chip and shows loading while results refetch. */
  function handleCategorySelect(next: CategoryFilter) {
    setLoading(true)
    setCategory(next)
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            FIND YOUR NEXT THING
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">Search</h1>
        </div>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </header>

      <label className="flex items-center gap-2.5 rounded-2xl border border-orange/35 bg-white/90 px-[15px] py-3.5 shadow-[0_7px_20px_rgba(99,59,46,0.055)]">
        <span className="text-orange">
          <SearchIcon />
        </span>
        <input
          type="text"
          value={query}
          placeholder="Search events"
          className="w-full text-sm text-ink outline-none placeholder:text-[#a0a5b1]"
          onChange={(e) => {
            setLoading(true)
            setQuery(e.target.value)
          }}
        />
      </label>

      <div className="mt-4 mb-4">
        <CategoryChips selected={category} onSelect={handleCategorySelect} />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <strong className="text-[13px] text-ink">
          {loading ? '…' : `${events.length} event${events.length === 1 ? '' : 's'}`}
        </strong>
        <span className="text-xs text-muted">Coming up</span>
      </div>

      {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}

      {loading && (
        <div className="mt-[11px] grid gap-2.5" aria-label="Loading events">
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <EmptyState
          icon={<SearchIcon />}
          message="No events found"
          description="Try a different search or category."
        />
      )}

      {!loading && !error && events.length > 0 && (
        <ul className="grid gap-2.5">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
