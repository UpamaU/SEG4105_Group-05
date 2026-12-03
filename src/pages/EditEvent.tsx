/**
 * Club-only page for editing an owned event with the shared EventForm.
 */
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { EventForm } from '../components/EventForm'
import { useToast } from '../components/useToast'
import { useRole } from '../context/useRole'
import {
  getClubForCurrentUser,
  getEventById,
  updateEvent,
  type CreateEventInput,
  type Event,
} from '../lib/api'

/** Loads one owned event and saves edits back through the API. */
export function EditEvent() {
  const { id } = useParams()
  const { role } = useRole()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [event, setEvent] = useState<Event | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [forbidden, setForbidden] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (role !== 'club' || !id) return

    let cancelled = false
    Promise.all([getEventById(id), getClubForCurrentUser()])
      .then(([found, club]) => {
        if (cancelled) return
        if (!found) {
          setNotFound(true)
          setLoaded(true)
          return
        }
        if (found.clubId !== club.id) {
          setForbidden(true)
          setLoaded(true)
          return
        }
        setEvent(found)
        setLoaded(true)
      })
      .catch(() => {
        if (!cancelled) {
          setNotFound(true)
          setLoaded(true)
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, role])

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Saves edits, toasts success, and returns to My Events. */
  async function handleSubmit(data: CreateEventInput) {
    if (!event) return
    setApiError('')
    setSaving(true)
    try {
      await updateEvent(event.id, data, role)
      showToast('Event updated')
      navigate('/my-events')
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Could not update event')
    } finally {
      setSaving(false)
    }
  }

  if (!id || (loaded && (notFound || forbidden || !event))) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-ink">
          {forbidden ? 'You can only edit your own events' : 'Event not found'}
        </p>
        <Link
          to="/my-events"
          className="mt-4 inline-block text-sm font-bold text-orange-dark underline"
        >
          Back to My Events
        </Link>
      </main>
    )
  }

  if (!loaded || !event) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-muted">Loading...</p>
      </main>
    )
  }

  return (
    <EventForm
      key={event.id}
      mode="edit"
      initial={{
        title: event.title,
        description: event.description,
        location: event.location,
        date: event.date,
        time: event.time,
        capacity: event.capacity,
        category: event.category,
      }}
      cancelTo="/my-events"
      saving={saving}
      apiError={apiError}
      onSubmit={handleSubmit}
    />
  )
}
