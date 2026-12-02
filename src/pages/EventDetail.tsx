/**
 * Event details, RSVP, and ticket link for one event.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getEventById,
  getMyTickets,
  getSpotsLeft,
  getUserById,
  registerForEvent,
  type Event,
} from '../lib/api'

/** Loads one event and lets the student register or open their ticket. */
export function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState<Event | null>(null)
  const [clubName, setClubName] = useState('')
  const [spotsLeft, setSpotsLeft] = useState(0)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }

    Promise.all([getEventById(id), getMyTickets(), getSpotsLeft(id).catch(() => 0)]).then(
      async ([found, tickets, spots]) => {
        if (!found) {
          setNotFound(true)
          setLoading(false)
          return
        }
        const club = await getUserById(found.clubId)
        const mine = tickets.find((item) => item.rsvp.eventId === found.id)
        setEvent(found)
        setClubName(club?.name ?? '')
        setSpotsLeft(spots)
        setTicketId(mine?.rsvp.id ?? null)
        setLoading(false)
      },
    )
  }, [id])

  /** RSVPs the current student and then offers a ticket link. */
  async function handleRegister() {
    if (!event) return
    setRegistering(true)
    setError('')
    setSuccess('')
    try {
      const rsvp = await registerForEvent(event.id)
      const spots = await getSpotsLeft(event.id)
      setTicketId(rsvp.id)
      setSpotsLeft(spots)
      setSuccess('You are registered.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register')
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return (
      <main className="p-6">
        <p className="text-sm text-gray-500">Loading...</p>
      </main>
    )
  }

  if (notFound || !event) {
    return (
      <main className="p-6">
        <p className="text-sm text-gray-900">Event not found</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-medium text-gray-900 underline">
          Back to Home
        </Link>
      </main>
    )
  }

  const isFull = spotsLeft <= 0
  const showViewTicket = ticketId !== null

  return (
    <main className="flex min-h-full flex-col p-6">
      <button
        type="button"
        className="self-start text-sm font-medium text-gray-500"
        onClick={() => navigate(-1)}
      >
        Back
      </button>
      <h1 className="mt-4 text-xl font-semibold text-gray-900">{event.title}</h1>
      <p className="mt-2 text-sm text-gray-700">{event.description}</p>
      <p className="mt-4 text-sm text-gray-500">
        {event.date} · {event.time}
      </p>
      <p className="mt-1 text-sm text-gray-500">{event.location}</p>
      <p className="mt-1 text-sm text-gray-500">{clubName}</p>
      <p className="mt-2 text-sm font-medium text-gray-700">{spotsLeft} spots left</p>

      <div className="mt-auto pt-8">
        {success && <p className="mb-3 text-sm text-green-700">{success}</p>}
        {showViewTicket ? (
          <Link
            to={`/ticket/${ticketId}`}
            className="block rounded-xl bg-gray-900 py-3 text-center text-sm font-medium text-white"
          >
            View Ticket
          </Link>
        ) : (
          <button
            type="button"
            className="w-full rounded-xl bg-gray-900 py-3 text-sm font-medium text-white disabled:bg-gray-300"
            disabled={registering || isFull}
            onClick={handleRegister}
          >
            {isFull ? 'Event Full' : registering ? 'Registering...' : 'Register'}
          </button>
        )}
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
    </main>
  )
}
