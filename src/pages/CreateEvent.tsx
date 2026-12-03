/**
 * Club-only page that creates a campus event via the shared EventForm.
 */
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { EventForm } from '../components/EventForm'
import { useRole } from '../context/useRole'
import { createEvent, type CreateEventInput } from '../lib/api'

/** Club create-event screen; students are sent home. */
export function CreateEvent() {
  const { role } = useRole()
  const navigate = useNavigate()
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Creates the event and opens its detail page. */
  async function handleSubmit(data: CreateEventInput) {
    setApiError('')
    setSaving(true)
    try {
      const event = await createEvent(data)
      navigate(`/event/${event.id}`)
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Could not create event')
    } finally {
      setSaving(false)
    }
  }

  return (
    <EventForm
      mode="create"
      cancelTo="/profile"
      saving={saving}
      apiError={apiError}
      onSubmit={handleSubmit}
    />
  )
}
