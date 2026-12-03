/**
 * Browse campus clubs with search, category chips, and club cards.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CategoryChips,
  type CategoryFilter,
} from '../components/CategoryChips'
import { CategoryTag } from '../components/CategoryTag'
import { EmptyState } from '../components/EmptyState'
import { RefreshButton } from '../components/RefreshButton'
import { Skeleton } from '../components/Skeleton'
import { usePageRefresh } from '../components/usePageRefresh'
import {
  getClubs,
  type Category,
  type ClubListItem,
} from '../lib/api'

/** Converts the chip selection into an optional API category filter. */
function categoryParam(filter: CategoryFilter): Category | undefined {
  return filter === 'All' ? undefined : filter
}

/** Builds two-letter initials from a club name. */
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

/** Magnifying-glass glyph for the search field and empty state. */
function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.15" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    </svg>
  )
}

/** Chevron-right glyph for club cards. */
function ChevronIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m9 6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** One club summary card linking to the public club profile. */
function ClubCard({ club }: { club: ClubListItem }) {
  const countLabel =
    club.upcomingEventCount === 1
      ? '1 upcoming event'
      : `${club.upcomingEventCount} upcoming events`

  return (
    <Link
      to={`/club/${club.id}`}
      className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] border border-orange/35 bg-white/90 p-3.5 text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
    >
      {club.logoUrl ? (
        <img
          src={club.logoUrl}
          alt=""
          className="size-[52px] shrink-0 rounded-[15px] border border-[#d58b72] object-cover"
        />
      ) : (
        <span className="grid size-[52px] shrink-0 place-items-center rounded-[15px] bg-linear-to-br from-[#cf6c49] to-[#913e28] text-sm font-extrabold text-white">
          {initials(club.name)}
        </span>
      )}
      <span className="min-w-0">
        <CategoryTag category={club.category} />
        <strong className="mt-0.5 block truncate text-[15px] font-extrabold tracking-[-0.02em] text-ink">
          {club.name}
        </strong>
        <small className="mt-1 line-clamp-2 block text-xs leading-snug text-muted">
          {club.bio}
        </small>
        <span className="mt-1.5 block text-[11px] font-semibold text-[#5e5854]">
          {countLabel}
        </span>
      </span>
      <span className="text-orange-dark">
        <ChevronIcon />
      </span>
    </Link>
  )
}

/** Lists campus clubs with optional text search and category filtering. */
export function Clubs() {
  const navigate = useNavigate()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [clubs, setClubs] = useState<ClubListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const hasActiveFilters = query.trim() !== '' || category !== 'All'

  useEffect(() => {
    getClubs({
      query: query.trim() || undefined,
      category: categoryParam(category),
    })
      .then((list) => {
        setClubs(list)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load clubs')
        setLoading(false)
        finishRefresh(err)
      })
  }, [query, category, refreshKey, finishRefresh])

  /** Updates the category chip and shows loading while results refetch. */
  function handleCategorySelect(next: CategoryFilter) {
    setLoading(true)
    setCategory(next)
  }

  /** Clears search query and category chips. */
  function handleClearFilters() {
    setLoading(true)
    setQuery('')
    setCategory('All')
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
          CAMPUS COMMUNITY
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Browse clubs
        </h1>
      </header>

      <label className="flex items-center gap-2.5 rounded-2xl border border-orange/35 bg-white/90 px-[15px] py-3.5 shadow-[0_7px_20px_rgba(99,59,46,0.055)]">
        <span className="text-orange">
          <SearchIcon />
        </span>
        <input
          type="text"
          value={query}
          placeholder="Search clubs"
          className="w-full text-sm text-ink outline-none placeholder:text-[#a0a5b1]"
          onChange={(e) => {
            setLoading(true)
            setQuery(e.target.value)
          }}
        />
      </label>

      <div className="mt-4 mb-4">
        <CategoryChips selected={category} onSelect={handleCategorySelect} />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <strong className="text-[13px] text-ink">
          {loading ? '…' : `${clubs.length} club${clubs.length === 1 ? '' : 's'}`}
        </strong>
        <span className="text-xs text-muted">On campus</span>
      </div>

      {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}

      {loading && (
        <div className="grid gap-2.5" aria-label="Loading clubs">
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
      )}

      {!loading && !error && clubs.length === 0 && (
        <EmptyState
          icon={<SearchIcon />}
          message="No clubs found"
          description={
            hasActiveFilters
              ? 'Try clearing filters or searching something else.'
              : 'Clubs will show up here once they join Gather.'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      )}

      {!loading && !error && clubs.length > 0 && (
        <ul className="grid gap-2.5">
          {clubs.map((club) => (
            <li key={club.id}>
              <ClubCard club={club} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
