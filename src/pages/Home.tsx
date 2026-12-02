/**
 * Discover feed of upcoming events.
 */
import { useEffect, useState } from 'react'
import { EventCard } from '../components/EventCard'
import { getEvents, type Event } from '../lib/api'

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Loads upcoming events soonest first and lists them as cards. */
export function Home() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getEvents().then((all) => {
      const today = todayStamp()
      const upcoming = all
        .filter((event) => event.date >= today)
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      setEvents(upcoming)
      setLoading(false)
    })
  }, [])

  return (
    <main className="p-6">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">Discover</h1>
      {loading && <p className="text-sm text-gray-500">Loading...</p>}
      {!loading && events.length === 0 && (
        <p className="text-sm text-gray-500">No events yet</p>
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
