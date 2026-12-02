/**
 * Search tab: filter events by title, description, or location.
 */
import { useEffect, useState } from 'react'
import { EventCard } from '../components/EventCard'
import { getEvents, searchEvents, type Event } from '../lib/api'

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Magnifying-glass glyph for the search field. */
function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.15" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    </svg>
  )
}

/** Skeleton placeholders shown while search results load. */
function SkeletonCards() {
  return (
    <div className="mt-[11px] grid gap-2.5" aria-label="Loading events">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex items-center gap-3.5 rounded-[18px] border border-line bg-white p-3"
        >
          <span className="h-[82px] w-[76px] shrink-0 animate-pulse rounded-[10px] bg-[#eee8e4]" />
          <span className="grid w-full gap-2">
            <i className="block h-2.5 w-[35%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
            <i className="block h-3.5 w-[80%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
            <i className="block h-2.5 w-[60%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
          </span>
        </div>
      ))}
    </div>
  )
}

/** Searches as the user types, or lists upcoming events when the query is empty. */
export function Search() {
  const [query, setQuery] = useState('')
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const trimmed = query.trim()
    const request = trimmed === '' ? getEvents() : searchEvents(query)
    request.then((list) => {
      const today = todayStamp()
      const shown =
        trimmed === '' ? list.filter((event) => event.date >= today) : list
      setEvents(shown)
      setLoading(false)
    })
  }, [query])

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          FIND YOUR NEXT THING
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">Search</h1>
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

      <div className="mt-4 mb-6 flex items-center justify-between">
        <strong className="text-[13px] text-ink">
          {loading ? '…' : `${events.length} event${events.length === 1 ? '' : 's'}`}
        </strong>
        <span className="text-xs text-muted">Coming up</span>
      </div>

      {loading && <SkeletonCards />}

      {!loading && events.length === 0 && (
        <div className="flex min-h-[220px] flex-col items-center justify-center text-center text-[#b5b9c3]">
          <span className="grid size-16 place-items-center rounded-[20px] border border-orange/35 bg-white text-orange-dark">
            <SearchIcon />
          </span>
          <h3 className="mt-3 mb-1 text-[17px] text-ink">No events found</h3>
          <p className="max-w-[250px] text-[13px] leading-normal text-muted">
            Try a different search.
          </p>
        </div>
      )}

      {!loading && events.length > 0 && (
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
