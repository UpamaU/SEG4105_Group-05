/**
 * Single ticket card after RSVP. No QR.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getMyTickets, getUserById, type Event, type Rsvp } from '../lib/api'

/** Formats a check-in timestamp for the status badge. */
function formatCheckIn(iso: string) {
  return new Date(iso).toLocaleString()
}

/** Loads one ticket by RSVP id and shows it as a readable card. */
export function Ticket() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState<{ rsvp: Rsvp; event: Event } | null>(null)
  const [attendeeName, setAttendeeName] = useState('')
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }

    getMyTickets().then(async (tickets) => {
      const found = tickets.find((item) => item.rsvp.id === id)
      if (!found) {
        setNotFound(true)
        setLoading(false)
        return
      }
      const user = await getUserById(found.rsvp.userId)
      setTicket(found)
      setAttendeeName(user?.name ?? '')
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <main className="p-6">
        <p className="text-sm text-gray-500">Loading...</p>
      </main>
    )
  }

  if (notFound || !ticket) {
    return (
      <main className="p-6">
        <p className="text-sm text-gray-900">Ticket not found</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-medium text-gray-900 underline">
          Back to Home
        </Link>
      </main>
    )
  }

  const { rsvp, event } = ticket

  return (
    <main className="p-6">
      <button
        type="button"
        className="text-sm font-medium text-gray-500"
        onClick={() => navigate(-1)}
      >
        Back
      </button>
      <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        {rsvp.checkedIn ? (
          <p className="text-xs font-medium text-gray-700">
            Checked in
            {rsvp.checkedInAt ? ` · ${formatCheckIn(rsvp.checkedInAt)}` : ''}
          </p>
        ) : (
          <p className="text-xs font-medium text-green-700">Valid</p>
        )}
        <h1 className="mt-3 text-xl font-semibold text-gray-900">{event.title}</h1>
        <p className="mt-2 text-sm text-gray-500">
          {event.date} · {event.time}
        </p>
        <p className="mt-1 text-sm text-gray-500">{event.location}</p>
        <p className="mt-3 text-sm text-gray-700">{attendeeName}</p>
        <p className="mt-6 font-mono text-2xl tracking-wide text-gray-900">{rsvp.ticketCode}</p>
      </div>
    </main>
  )
}
