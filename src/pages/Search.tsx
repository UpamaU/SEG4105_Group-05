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
    <main className="p-6">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">Search</h1>
      <input
        type="text"
        value={query}
        placeholder="Search events"
        className="mb-4 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
        onChange={(e) => {
          setLoading(true)
          setQuery(e.target.value)
        }}
      />
      {loading && <p className="text-sm text-gray-500">Loading...</p>}
      {!loading && events.length === 0 && (
        <p className="text-sm text-gray-500">No events found</p>
      )}
      {!loading && events.length > 0 && (
        <ul className="flex flex-col gap-3">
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
