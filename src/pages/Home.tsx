/**
 * Discover feed of upcoming events.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EventCard } from '../components/EventCard'
import { getEvents, type Event } from '../lib/api'
import heroImage from '../assets/hero.png'

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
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

/** Skeleton placeholders shown while events load. */
function SkeletonCards() {
  return (
    <div className="mt-[11px] grid gap-2.5" aria-label="Loading events">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex items-center gap-3.5 rounded-[18px] border border-line bg-white p-3"
        >
          <span className="h-[82px] w-[76px] shrink-0 animate-pulse rounded-[10px] bg-[#eee8e4]" />
          <span className="grid w-full gap-2">
            <i className="block h-2.5 w-[35%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
            <i className="block h-3.5 w-[80%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
            <i className="block h-2.5 w-[60%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
          </span>
        </div>
      ))}
    </div>
  )
}

/** Loads upcoming events soonest first and lists them as cards. */
export function Home() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getEvents().then((all) => {
      const today = todayStamp()
      const upcoming = all
        .filter((event) => event.date >= today)
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      setEvents(upcoming)
      setLoading(false)
    })
  }, [])

  const featured = events[0] ?? null

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa]">
      <header className="flex items-center justify-between px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-[18px]">
        <div>
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            {todayEyebrow()}
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
            What&apos;s happening
          </h1>
        </div>
        <Link
          to="/profile"
          className="grid size-12 place-items-center rounded-full border border-[#d58b72] bg-linear-to-br from-[#cf6c49] to-[#913e28] text-xs font-bold text-white shadow-[0_7px_18px_rgba(110,52,34,0.2)]"
          aria-label="Open profile"
        >
          MC
        </Link>
      </header>

      <div className="px-[22px] pb-8">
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
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
                CURATED FOR YOU
              </span>
              <h2 className="mt-0.5 text-[21px] font-extrabold tracking-[-0.03em] text-ink">
                Explore events
              </h2>
            </div>
            {!loading && (
              <span className="grid size-[30px] min-w-[30px] place-items-center rounded-full bg-[#f2e9e3] text-xs font-bold text-orange-dark">
                {events.length}
              </span>
            )}
          </div>

          {loading && <SkeletonCards />}

          {!loading && events.length === 0 && (
            <div className="flex min-h-[220px] flex-col items-center justify-center text-center text-[#b5b9c3]">
              <span className="grid size-16 place-items-center rounded-[20px] border border-orange/35 bg-white text-orange-dark">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 3.5 13.8 9H19.5l-4.5 3.4 1.7 5.6L12 14.8 7.3 18l1.7-5.6L4.5 9h5.7L12 3.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h3 className="mt-3 mb-1 text-[17px] text-ink">Nothing here yet</h3>
              <p className="max-w-[250px] text-[13px] leading-normal text-muted">
                Check back soon for more campus events.
              </p>
            </div>
          )}

          {!loading && events.length > 0 && (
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
    </main>
  )
}
