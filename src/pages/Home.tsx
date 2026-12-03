/**
 * Discover feed of upcoming events.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CategoryChips,
  type CategoryFilter,
} from '../components/CategoryChips'
import { EmptyState } from '../components/EmptyState'
import { EventCard } from '../components/EventCard'
import { FilterSheet } from '../components/FilterSheet'
import { RefreshButton } from '../components/RefreshButton'
import { Skeleton } from '../components/Skeleton'
import { usePageRefresh } from '../components/usePageRefresh'
import { useRole } from '../context/useRole'
import {
  getClubForCurrentUser,
  getEvents,
  getUserForRole,
  type Category,
  type Event,
  type EventQueryOptions,
} from '../lib/api'
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  type EventFilters,
} from '../lib/eventFilters'
import heroImage from '../assets/hero.png'

/** Converts the chip selection into an optional API category filter. */
function categoryParam(filter: CategoryFilter): Category | undefined {
  return filter === 'All' ? undefined : filter
}

/** Builds getEvents options from category chips and sheet filters. */
function buildQueryOptions(
  category: CategoryFilter,
  filters: EventFilters,
): EventQueryOptions {
  return {
    category: categoryParam(category),
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    location: filters.location.trim() || undefined,
    hasSpotsLeft: filters.hasSpotsLeft || undefined,
    sort: filters.sort,
  }
}

/** Formats today's date for the Discover eyebrow. */
function todayEyebrow() {
  return new Date()
    .toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    .toUpperCase()
}

/** Formats an event date/time for the hero card. */
function heroMeta(event: Event) {
  const parsed = new Date(`${event.date}T12:00:00`)
  const weekday = Number.isNaN(parsed.getTime())
    ? event.date
    : parsed.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()
  return `${weekday} · ${event.time}`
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

/** Funnel glyph for the filters button. */
function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 6h16M7 12h10M10 18h4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Builds two-letter initials from a display name. */
function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Loads upcoming events soonest first and lists them as cards. */
export function Home() {
  const { role } = useRole()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [filters, setFilters] = useState<EventFilters>(DEFAULT_FILTERS)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [avatarLabel, setAvatarLabel] = useState('')

  const activeFilterCount = countActiveFilters(filters)
  const hasActiveFilters = category !== 'All' || activeFilterCount > 0

  useEffect(() => {
    if (!role) return

    let cancelled = false
    const request =
      role === 'student'
        ? getUserForRole('student').then((user) => initials(user.name))
        : getClubForCurrentUser().then((club) => initials(club.name))

    request
      .then((label) => {
        if (!cancelled) setAvatarLabel(label)
      })
      .catch(() => {
        if (!cancelled) setAvatarLabel('')
      })

    return () => {
      cancelled = true
    }
  }, [role])

  useEffect(() => {
    getEvents(buildQueryOptions(category, filters))
      .then((list) => {
        setEvents(list)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load events')
        setLoading(false)
        finishRefresh(err)
      })
  }, [category, filters, refreshKey, finishRefresh])

  /** Updates the category chip and shows loading while results refetch. */
  function handleCategorySelect(next: CategoryFilter) {
    setLoading(true)
    setCategory(next)
  }

  /** Applies sheet filters and shows loading while results refetch. */
  function handleApplyFilters(next: EventFilters) {
    setLoading(true)
    setFilters(next)
  }

  /** Clears category chips and sheet filters. */
  function handleClearFilters() {
    setLoading(true)
    setCategory('All')
    setFilters(DEFAULT_FILTERS)
  }

  const featured = events[0] ?? null

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa]">
      <header className="flex items-center justify-between gap-3 px-[22px] pb-[18px]">
        <div className="min-w-0">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            {todayEyebrow()}
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
            What&apos;s happening
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="relative grid size-10 place-items-center rounded-full border border-orange/35 bg-white text-orange-dark shadow-[0_7px_18px_rgba(99,59,46,0.06)]"
            aria-label="Open filters"
            onClick={() => setSheetOpen(true)}
          >
            <FilterIcon />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 grid min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[10px] font-extrabold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
          <RefreshButton onClick={refresh} loading={refreshing} />
          <Link
            to="/profile"
            className="grid size-12 place-items-center rounded-full border border-[#d58b72] bg-linear-to-br from-[#cf6c49] to-[#913e28] text-xs font-bold text-white shadow-[0_7px_18px_rgba(110,52,34,0.2)]"
            aria-label="Open profile"
          >
            {avatarLabel || '·'}
          </Link>
        </div>
      </header>

      <div className="px-[22px] pb-8">
        {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}
        {featured && (
          <Link
            to={`/event/${featured.id}`}
            className="relative block h-[255px] w-full overflow-hidden rounded-[24px] border border-orange/70 text-left text-white shadow-[0_14px_30px_rgba(104,53,37,0.14)]"
          >
            <img
              src={heroImage}
              alt=""
              className="size-full object-cover transition-transform duration-500 ease-out hover:scale-[1.025]"
            />
            <span
              className="absolute inset-0 bg-linear-to-b from-[rgba(14,20,39,0.05)] to-[rgba(14,20,39,0.82)]"
              aria-hidden="true"
            />
            <span className="absolute top-[15px] left-[15px] rounded-full border border-orange/55 bg-white/92 px-2.5 py-1.5 text-[10px] font-extrabold tracking-[0.06em] text-orange-dark uppercase">
              Happening this week
            </span>
            <span className="absolute inset-x-[19px] bottom-[19px]">
              <small className="mb-1 block text-[10px] font-extrabold tracking-[0.1em] text-[#f1ba96]">
                {heroMeta(featured)}
              </small>
              <strong className="block text-[26px] tracking-[-0.03em]">{featured.title}</strong>
              <span className="mt-1 block text-[13px] text-white/80">
                {featured.description}
              </span>
            </span>
          </Link>
        )}

        <section className="pt-[29px]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
                CURATED FOR YOU
              </span>
              <h2 className="mt-0.5 text-[21px] font-extrabold tracking-[-0.03em] text-ink">
                Explore events
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/clubs"
                className="rounded-full border border-orange/40 bg-white px-3 py-1.5 text-xs font-bold text-orange-dark"
              >
                Clubs
              </Link>
              {!loading && (
                <span className="grid size-[30px] min-w-[30px] place-items-center rounded-full bg-[#f2e9e3] text-xs font-bold text-orange-dark">
                  {events.length}
                </span>
              )}
            </div>
          </div>

          <div className="mt-3.5 mb-2">
            <CategoryChips selected={category} onSelect={handleCategorySelect} />
          </div>

          {loading && (
            <div className="mt-[11px] grid gap-2.5" aria-label="Loading events">
              <Skeleton />
              <Skeleton />
              <Skeleton />
            </div>
          )}

          {!loading && !error && events.length === 0 && (
            <EmptyState
              icon={<SparkIcon />}
              message="Nothing here yet"
              description={
                hasActiveFilters
                  ? 'Try clearing filters for more campus events.'
                  : 'Try another category for more campus events.'
              }
              actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
              onAction={hasActiveFilters ? handleClearFilters : undefined}
            />
          )}

          {!loading && !error && events.length > 0 && (
            <ul className="mt-[11px] grid gap-2.5">
              {events.map((event) => (
                <li key={event.id}>
                  <EventCard event={event} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {sheetOpen && (
        <FilterSheet
          values={filters}
          onApply={handleApplyFilters}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </main>
  )
}
