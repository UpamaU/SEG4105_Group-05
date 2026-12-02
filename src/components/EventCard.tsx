/**
 * Clickable event summary used in lists.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSpotsLeft, type Event } from '../lib/api'

/** Shows title, date/time, location, and spots left; links to the event. */
export function EventCard({ event }: { event: Event }) {
  const [spotsLeft, setSpotsLeft] = useState<number | null>(null)

  useEffect(() => {
    getSpotsLeft(event.id).then(setSpotsLeft)
  }, [event.id])

  return (
    <Link
      to={`/event/${event.id}`}
      className="block rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
    >
      <h2 className="text-base font-semibold text-gray-900">{event.title}</h2>
      <p className="mt-1 text-sm text-gray-500">
        {event.date} · {event.time}
      </p>
      <p className="mt-1 text-sm text-gray-500">{event.location}</p>
      <p className="mt-2 text-sm font-medium text-gray-700">
        {spotsLeft === null ? '…' : `${spotsLeft} spots left`}
      </p>
    </Link>
  )
}
