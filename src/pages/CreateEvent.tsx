/**
 * Club-only page that creates a campus event via the shared EventForm.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EventForm } from '../components/EventForm'
import { createEvent, type CreateEventInput } from '../lib/api'

/** Club create-event screen (route guarded by RequireRole). */
export function CreateEvent() {
  const navigate = useNavigate()
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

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
