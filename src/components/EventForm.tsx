/**
 * Shared create/edit event form with live preview and field validation.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from './Button'
import { CategoryTag } from './CategoryTag'
import { Input } from './Input'
import { CATEGORIES, type Category, type CreateEventInput } from '../lib/api'

type FieldErrors = {
  title?: string
  category?: string
  location?: string
  date?: string
  time?: string
  capacity?: string
}

type EventFormProps = {
  mode: 'create' | 'edit'
  initial?: CreateEventInput
  cancelTo: string
  saving: boolean
  apiError?: string
  onSubmit: (data: CreateEventInput) => void | Promise<void>
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Formats YYYY-MM-DD into a compact cover label like DEC 04. */
function shortDateLabel(date: string) {
  if (!date) return 'TBD'
  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase()
}

/** Chevron-left glyph for the back control. */
function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 6 9 12l6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Spark glyph for the live preview cover. */
function SparkIcon() {
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 13.8 9H19.5l-4.5 3.4 1.7 5.6L12 14.8 7.3 18l1.7-5.6L4.5 9h5.7L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Club event form used by Create Event and Edit Event pages. */
export function EventForm({
  mode,
  initial,
  cancelTo,
  saving,
  apiError = '',
  onSubmit,
}: EventFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState<Category | ''>(initial?.category ?? '')
  const [location, setLocation] = useState(initial?.location ?? '')
  const [date, setDate] = useState(initial?.date ?? '')
  const [time, setTime] = useState(initial?.time ?? '')
  const [capacity, setCapacity] = useState(
    initial?.capacity != null ? String(initial.capacity) : '',
  )
  const [errors, setErrors] = useState<FieldErrors>({})

  /** Checks required fields and that the date is not in the past. */
  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (!title.trim()) next.title = 'Title is required'
    if (!category) next.category = 'Category is required'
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

  /** Validates then hands trimmed values to the parent submit handler. */
  async function handleSubmit() {
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !category) return

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      date,
      time,
      capacity: Number(capacity),
      category,
    })
  }

  const previewTitle = title.trim() || 'Untitled event'
  const previewMeta = `${time || 'Time TBD'} · ${location.trim() || 'Location TBD'}`
  const isEdit = mode === 'edit'

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to={cancelTo}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          {isEdit ? 'EVENT SETTINGS' : 'NEW EVENT'}
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          {isEdit ? 'Edit event' : 'Create event'}
        </h1>
      </header>

      <section className="rounded-[19px] border border-orange/40 bg-linear-to-br from-white to-[#faf0ec] p-3.5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          LIVE EVENT CARD PREVIEW
        </span>
        <div className="mt-2.5 flex items-center gap-3 rounded-[15px] border border-orange/30 bg-white p-2 shadow-[0_5px_16px_rgba(49,49,49,0.05)]">
          <div className="relative grid h-[62px] w-[68px] shrink-0 place-items-center overflow-hidden rounded-[11px] bg-linear-to-br from-[#cf6b48] to-[#8e3c27] text-white/85">
            <SparkIcon />
            <span className="absolute inset-x-1 bottom-1 rounded-[5px] bg-[rgba(49,49,49,0.7)] px-0.5 py-0.5 text-center text-[7px] font-extrabold text-white">
              {shortDateLabel(date)}
            </span>
          </div>
          <div className="min-w-0">
            {category && <CategoryTag category={category} />}
            <strong className="block truncate text-xs text-ink">{previewTitle}</strong>
            <small className="mt-1 block truncate text-[8px] text-muted">{previewMeta}</small>
          </div>
        </div>
      </section>

      <div className="mt-[18px] grid gap-[15px]">
        <Input
          label="Event name"
          hint="Required"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && <p className="-mt-2 text-sm text-[#a34c39]">{errors.title}</p>}

        <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
          <span className="flex items-baseline justify-between gap-2">
            <span>Category</span>
            <em className="text-[8px] font-medium not-italic text-[#a6978d]">Required</em>
          </span>
          <select
            value={category}
            className="w-full appearance-none rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)]"
            onChange={(e) => setCategory(e.target.value as Category | '')}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {errors.category && <p className="-mt-2 text-sm text-[#a34c39]">{errors.category}</p>}

        <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
          <span className="flex items-baseline justify-between gap-2">
            <span>Description</span>
            <em className="text-[8px] font-medium not-italic text-[#a6978d]">Optional</em>
          </span>
          <textarea
            value={description}
            rows={3}
            className="w-full resize-none rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)]"
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <Input
          label="Location"
          hint="Required"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        {errors.location && <p className="-mt-2 text-sm text-[#a34c39]">{errors.location}</p>}

        <Input
          label="Date"
          hint="Required"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        {errors.date && <p className="-mt-2 text-sm text-[#a34c39]">{errors.date}</p>}

        <Input
          label="Time"
          hint="Required"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        {errors.time && <p className="-mt-2 text-sm text-[#a34c39]">{errors.time}</p>}

        <Input
          label="Event capacity"
          hint="Required"
          type="number"
          min={1}
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
        />
        {errors.capacity && <p className="-mt-2 text-sm text-[#a34c39]">{errors.capacity}</p>}
      </div>

      {apiError && <p className="mt-4 text-sm text-[#a34c39]">{apiError}</p>}

      <Button className="mt-[18px]" disabled={saving} onClick={handleSubmit}>
        {saving
          ? isEdit
            ? 'Saving…'
            : 'Creating...'
          : isEdit
            ? 'Save changes'
            : 'Create event'}
      </Button>
      <Link
        to={cancelTo}
        className="mt-2.5 block w-full rounded-[14px] border border-transparent py-3.5 text-center text-[13px] font-bold text-muted"
      >
        Cancel
      </Link>
    </main>
  )
}
