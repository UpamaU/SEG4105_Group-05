/**
 * List of the current student's tickets.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyTickets, type Event, type Rsvp } from '../lib/api'

/** Loads tickets and shows small cards that open the ticket page. */
export function MyTickets() {
  const [tickets, setTickets] = useState<{ rsvp: Rsvp; event: Event }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyTickets().then((list) => {
      setTickets(list)
      setLoading(false)
    })
  }, [])

  return (
    <main className="p-6">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">My Tickets</h1>
      {loading && <p className="text-sm text-gray-500">Loading...</p>}
      {!loading && tickets.length === 0 && (
        <Link to="/home" className="text-sm text-gray-500 underline">
          No tickets yet
        </Link>
      )}
      {!loading && tickets.length > 0 && (
        <ul className="flex flex-col gap-3">
          {tickets.map(({ rsvp, event }) => (
            <li key={rsvp.id}>
              <Link
                to={`/ticket/${rsvp.id}`}
                className="block rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <h2 className="text-base font-semibold text-gray-900">{event.title}</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {event.date} · {event.time}
                </p>
                <p className="mt-1 text-sm text-gray-500">{event.location}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
