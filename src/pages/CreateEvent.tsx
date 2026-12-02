/**
 * Club-only form for creating a campus event.
 */
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { createEvent } from '../lib/api'

type FieldErrors = {
  title?: string
  location?: string
  date?: string
  time?: string
  capacity?: string
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Club create-event form; students are sent home. */
export function CreateEvent() {
  const { role } = useRole()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [capacity, setCapacity] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Checks required fields and that the date is not in the past. */
  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (!title.trim()) next.title = 'Title is required'
    if (!location.trim()) next.location = 'Location is required'
    if (!date) {
      next.date = 'Date is required'
    } else if (date < todayStamp()) {
      next.date = 'Date cannot be in the past'
    }
    if (!time) next.time = 'Time is required'
    const cap = Number(capacity)
    if (!capacity || !Number.isInteger(cap) || cap < 1) {
      next.capacity = 'Capacity must be at least 1'
    }
    return next
  }

  /** Creates the event and opens its detail page. */
  async function handleSubmit() {
    const nextErrors = validate()
    setErrors(nextErrors)
    setApiError('')
    setSuccess('')
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const event = await createEvent({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        date,
        time,
        capacity: Number(capacity),
      })
      setSuccess('Event created.')
      navigate(`/event/${event.id}`)
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Could not create event')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold text-gray-900">Create Event</h1>
      <div className="mt-4 flex flex-col gap-3">
        <label className="text-sm text-gray-700">
          Title
          <input
            type="text"
            value={title}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}

        <label className="text-sm text-gray-700">
          Description
          <textarea
            value={description}
            rows={3}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <label className="text-sm text-gray-700">
          Location
          <input
            type="text"
            value={location}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
        {errors.location && <p className="text-sm text-red-600">{errors.location}</p>}

        <label className="text-sm text-gray-700">
          Date
          <input
            type="date"
            value={date}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        {errors.date && <p className="text-sm text-red-600">{errors.date}</p>}

        <label className="text-sm text-gray-700">
          Time
          <input
            type="time"
            value={time}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
            onChange={(e) => setTime(e.target.value)}
          />
        </label>
        {errors.time && <p className="text-sm text-red-600">{errors.time}</p>}

        <label className="text-sm text-gray-700">
          Capacity
          <input
            type="number"
            min={1}
            value={capacity}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none"
            onChange={(e) => setCapacity(e.target.value)}
          />
        </label>
        {errors.capacity && <p className="text-sm text-red-600">{errors.capacity}</p>}
      </div>

      {success && <p className="mt-4 text-sm text-green-700">{success}</p>}
      {apiError && <p className="mt-4 text-sm text-red-600">{apiError}</p>}

      <button
        type="button"
        className="mt-6 w-full rounded-xl bg-gray-900 py-3 text-sm font-medium text-white disabled:bg-gray-300"
        disabled={saving}
        onClick={handleSubmit}
      >
        {saving ? 'Creating...' : 'Create Event'}
      </button>
      <Link
        to="/profile"
        className="mt-3 block w-full rounded-xl border border-gray-300 py-3 text-center text-sm font-medium text-gray-900"
      >
        Cancel
      </Link>
    </main>
  )
}
