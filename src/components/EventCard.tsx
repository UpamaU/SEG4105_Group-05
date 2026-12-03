/**
 * Clickable event summary used in lists.
 */
import { useEffect, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { useRole } from '../context/useRole'
import { getSpotsLeft, isEventSaved, toggleSavedEvent, type Event } from '../lib/api'
import { CategoryTag } from './CategoryTag'
import { RegisteredCheck } from './RegisteredCheck'
import { useToast } from './useToast'

/** Formats YYYY-MM-DD into a compact cover label like DEC 04. */
function shortDateLabel(date: string): string {
  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase()
}

/** Bookmark glyph; filled when the event is saved. */
function BookmarkIcon({ saved }: { saved: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinejoin="round"
        fill={saved ? 'currentColor' : 'none'}
      />
    </svg>
  )
}

/** Shows cover art, title, date/time, location, spots left, and a bookmark toggle. */
export function EventCard({
  event,
  onSavedChange,
  registered = false,
}: {
  event: Event
  onSavedChange?: (saved: boolean) => void
  /** When true, shows a small Registered tag next to the category. */
  registered?: boolean
}) {
  const { role } = useRole()
  const { showToast } = useToast()
  const [spotsLeft, setSpotsLeft] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)
  const [toggling, setToggling] = useState(false)
  const isStudent = role === 'student'
  const showRegistered = isStudent && registered

  useEffect(() => {
    getSpotsLeft(event.id).then(setSpotsLeft)
  }, [event.id])

  useEffect(() => {
    if (!isStudent) {
      return
    }
    isEventSaved(event.id)
      .then(setSaved)
      .catch(() => setSaved(false))
  }, [event.id, isStudent])

  /** Toggles the bookmark without navigating to the event. */
  async function handleToggle(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    e.stopPropagation()
    if (toggling || !isStudent) return
    setToggling(true)
    try {
      const next = await toggleSavedEvent(event.id)
      setSaved(next)
      showToast(next ? 'Saved' : 'Removed from saved')
      onSavedChange?.(next)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update saved', 'error')
    } finally {
      setToggling(false)
    }
  }

  return (
    <article className="relative">
      <Link
        to={`/event/${event.id}`}
        className={`flex items-center gap-3.5 rounded-[18px] border border-orange/35 bg-white/90 p-3 shadow-[0_7px_20px_rgba(99,59,46,0.055)] ${
          isStudent ? 'pr-3' : ''
        }`}
      >
        <div className="relative grid h-[82px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-[14px] bg-linear-to-br from-[#cf6b48] to-[#8e3c27] text-white/80">
          <span
            className="pointer-events-none absolute size-[68px] translate-x-5 -translate-y-5 rounded-full border border-white/25"
            aria-hidden="true"
          />
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3.5 13.8 9H19.5l-4.5 3.4 1.7 5.6L12 14.8 7.3 18l1.7-5.6L4.5 9h5.7L12 3.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute inset-x-1.5 bottom-1.5 rounded-[7px] border border-white/40 bg-[rgba(74,35,25,0.65)] px-1 py-1 text-center text-[8px] font-extrabold tracking-[0.06em] text-white backdrop-blur-[5px]">
            {shortDateLabel(event.date)}
          </span>
        </div>

        <div className={`min-w-0 flex-1 text-left ${isStudent ? 'pr-8' : ''}`}>
          <div className="mb-0.5 flex min-h-4 items-center gap-1.5">
            <CategoryTag category={event.category} />
            {showRegistered && (
              <span className="inline-flex items-center gap-0.5 text-[7px] font-bold tracking-[0.04em] text-registered uppercase">
                <RegisteredCheck className="size-2.5" />
                Registered
              </span>
            )}
          </div>
          <h2 className="truncate text-[15px] font-extrabold tracking-[-0.02em] text-ink">
            {event.title}
          </h2>
          <p className="mt-0.5 truncate text-xs text-muted">
            {event.time} · {event.location}
          </p>
          <span className="mt-1.5 block text-[11px] font-semibold text-[#5e5854]">
            {spotsLeft === null ? '…' : `${spotsLeft} spots left`}
          </span>
        </div>
      </Link>

      {isStudent && (
        <button
          type="button"
          className={`absolute top-2.5 right-2.5 grid size-[29px] place-items-center rounded-[9px] border border-orange/35 ${
            saved
              ? 'bg-orange text-white'
              : 'bg-white text-orange-dark'
          }`}
          aria-label={saved ? 'Remove bookmark' : 'Save event'}
          disabled={toggling}
          onClick={handleToggle}
        >
          <BookmarkIcon saved={saved} />
        </button>
      )}
    </article>
  )
}
