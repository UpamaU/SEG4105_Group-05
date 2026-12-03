/**
 * Clickable event summary used in lists.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSpotsLeft, type Event } from '../lib/api'
import { CategoryTag } from './CategoryTag'

/** Formats YYYY-MM-DD into a compact cover label like DEC 04. */
function shortDateLabel(date: string): string {
  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase()
}

/** Shows cover art, title, date/time, location, and spots left. */
export function EventCard({ event }: { event: Event }) {
  const [spotsLeft, setSpotsLeft] = useState<number | null>(null)

  useEffect(() => {
    getSpotsLeft(event.id).then(setSpotsLeft)
  }, [event.id])

  return (
    <Link
      to={`/event/${event.id}`}
      className="flex items-center gap-3.5 rounded-[18px] border border-orange/35 bg-white/90 p-3 shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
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

      <div className="min-w-0 flex-1 text-left">
        <CategoryTag category={event.category} />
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
  )
}
