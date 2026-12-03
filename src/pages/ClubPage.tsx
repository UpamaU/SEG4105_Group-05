/**
 * Public club profile with upcoming events for that club.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CategoryTag } from '../components/CategoryTag'
import { EmptyState } from '../components/EmptyState'
import { EventCard } from '../components/EventCard'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import {
  getClubProfile,
  getEvents,
  type ClubProfile,
  type Event,
} from '../lib/api'

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Builds initials from a club name. */
function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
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

/** Mail glyph for club contact. */
function MailIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="m4.5 7.5 7.5 6 7.5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Spark glyph for the empty events state. */
function SparkIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 13.8 9H19.5l-4.5 3.4 1.7 5.6L12 14.8 7.3 18l1.7-5.6L4.5 9h5.7L12 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Loads one club and lists its upcoming events as cards. */
export function ClubPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [club, setClub] = useState<ClubProfile | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [resolvedId, setResolvedId] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState('')
  const missingId = !id
  const loading = Boolean(id) && resolvedId !== id
  const showLoadError = Boolean(id) && resolvedId === id && Boolean(loadError)
  const showNotFound =
    missingId || (resolvedId === id && !loadError && (notFound || !club))

  useEffect(() => {
    if (!id) return

    Promise.all([getClubProfile(id), getEvents()])
      .then(([found, allEvents]) => {
        if (!found) {
          setNotFound(true)
          setClub(null)
          setEvents([])
          setLoadError('')
          setResolvedId(id)
          finishRefresh()
          return
        }

        const today = todayStamp()
        const upcoming = allEvents
          .filter((event) => event.clubId === found.id && event.date >= today)
          .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))

        setClub(found)
        setEvents(upcoming)
        setNotFound(false)
        setLoadError('')
        setResolvedId(id)
        finishRefresh()
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Could not load club')
        setClub(null)
        setResolvedId(id)
        finishRefresh(err)
      })
  }, [id, refreshKey, finishRefresh])

  if (showLoadError) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-[#a34c39]">{loadError}</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-bold text-orange-dark underline">
          Back to Home
        </Link>
      </main>
    )
  }

  if (showNotFound) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-ink">Club not found</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-bold text-orange-dark underline">
          Back to Home
        </Link>
      </main>
    )
  }

  if (loading || !club) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-muted">Loading...</p>
      </main>
    )
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink"
          onClick={() => navigate(-1)}
        >
          <BackIcon /> Back
        </button>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </div>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          CLUB PROFILE
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          {club.name}
        </h1>
      </header>

      <section className="rounded-[20px] border border-orange/75 bg-[radial-gradient(circle_at_92%_5%,rgba(196,93,60,0.16),transparent_32%),#fff] p-[19px] text-ink shadow-[0_13px_28px_rgba(99,59,46,0.1)]">
        <div className="flex items-center gap-4">
          {club.logoUrl ? (
            <img
              src={club.logoUrl}
              alt=""
              className="size-[72px] shrink-0 rounded-full border border-[#d58b72] object-cover shadow-[0_7px_18px_rgba(110,52,34,0.2)]"
            />
          ) : (
            <div className="grid size-[72px] shrink-0 place-items-center rounded-full border border-[#d58b72] bg-linear-to-br from-[#cf6c49] to-[#913e28] text-[20px] font-extrabold text-white shadow-[0_7px_18px_rgba(110,52,34,0.2)]">
              {initials(club.name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <CategoryTag category={club.category} />
            <p className="mt-1 text-xs text-muted">{events.length} upcoming event{events.length === 1 ? '' : 's'}</p>
          </div>
        </div>
        {club.bio && (
          <p className="mt-4 text-sm leading-[1.65] text-[#50586b]">{club.bio}</p>
        )}
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <MailIcon />
          <a href={`mailto:${club.contactEmail}`} className="font-semibold text-orange-dark">
            {club.contactEmail}
          </a>
        </p>
      </section>

      <section className="mt-6">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          UPCOMING
        </span>
        <h2 className="mt-0.5 text-[22px] font-extrabold tracking-[-0.04em] text-ink">Events</h2>

        {events.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<SparkIcon />}
              message="No upcoming events"
              description="This club has nothing scheduled right now."
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
