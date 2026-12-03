/**
 * Search tab: filter events by title, description, or location.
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
import {
  getEvents,
  searchEvents,
  type Category,
  type Event,
  type EventQueryOptions,
} from '../lib/api'
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  type EventFilters,
} from '../lib/eventFilters'

/** Converts the chip selection into an optional API category filter. */
function categoryParam(filter: CategoryFilter): Category | undefined {
  return filter === 'All' ? undefined : filter
}

/** Builds query options from category chips and sheet filters. */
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

/** Magnifying-glass glyph for the search field and empty state. */
function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.15" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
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

/** Searches as the user types, or lists upcoming events when the query is empty. */
export function Search() {
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [filters, setFilters] = useState<EventFilters>(DEFAULT_FILTERS)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const activeFilterCount = countActiveFilters(filters)
  const hasActiveFilters =
    query.trim() !== '' || category !== 'All' || activeFilterCount > 0

  useEffect(() => {
    const trimmed = query.trim()
    const options = buildQueryOptions(category, filters)
    const request =
      trimmed === '' ? getEvents(options) : searchEvents(query, options)
    request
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
  }, [query, category, filters, refreshKey, finishRefresh])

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

  /** Clears search query, category chips, and sheet filters. */
  function handleClearFilters() {
    setLoading(true)
    setQuery('')
    setCategory('All')
    setFilters(DEFAULT_FILTERS)
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            FIND YOUR NEXT THING
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">Search</h1>
        </div>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </header>

      <div className="flex items-center gap-2.5">
        <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-orange/35 bg-white/90 px-[15px] py-3.5 shadow-[0_7px_20px_rgba(99,59,46,0.055)]">
          <span className="text-orange">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            placeholder="Search events"
            className="w-full text-sm text-ink outline-none placeholder:text-[#a0a5b1]"
            onChange={(e) => {
              setLoading(true)
              setQuery(e.target.value)
            }}
          />
        </label>
        <button
          type="button"
          className="relative grid size-[50px] shrink-0 place-items-center rounded-2xl border border-orange/35 bg-white/90 text-orange-dark shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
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
      </div>

      <p className="mt-3 text-sm text-muted">
        Looking for organizers?{' '}
        <Link to="/clubs" className="font-bold text-orange-dark underline">
          Browse clubs
        </Link>
      </p>

      <div className="mt-4 mb-4">
        <CategoryChips selected={category} onSelect={handleCategorySelect} />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <strong className="text-[13px] text-ink">
          {loading ? '…' : `${events.length} event${events.length === 1 ? '' : 's'}`}
        </strong>
        <span className="text-xs text-muted">Coming up</span>
      </div>

      {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}

      {loading && (
        <div className="mt-[11px] grid gap-2.5" aria-label="Loading events">
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <EmptyState
          icon={<SearchIcon />}
          message="No events found"
          description={
            hasActiveFilters
              ? 'Try clearing filters or searching something else.'
              : 'Try a different search or category.'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      )}

      {!loading && !error && events.length > 0 && (
        <ul className="grid gap-2.5">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}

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
