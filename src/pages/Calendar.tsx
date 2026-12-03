/**
 * Month calendar of events with a selected-day list.
 */
import { useEffect, useState } from 'react'
import { EventCard } from '../components/EventCard'
import { RefreshButton } from '../components/RefreshButton'
import { RegisteredCheck } from '../components/RegisteredCheck'
import { usePageRefresh } from '../components/usePageRefresh'
import { useRole } from '../context/useRole'
import {
  getEvents,
  getEventsByDate,
  getMyRegisteredDates,
  getMyTickets,
  type Event,
} from '../lib/api'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** Pads a number to two digits. */
function pad(n: number) {
  return String(n).padStart(2, '0')
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Builds a YYYY-MM-DD stamp for a calendar cell. */
function dateStamp(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

/** Calendar glyph for the empty-day state. */
function CalendarIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 9.5h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Skeleton placeholders shown while day events load. */
function SkeletonCards() {
  return (
    <div className="mt-[11px] grid gap-2.5" aria-label="Loading events">
      {[1, 2].map((item) => (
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

/** Renders the current month grid and events for the selected day. */
export function Calendar() {
  const today = todayStamp()
  const now = new Date()
  const { role } = useRole()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [view, setView] = useState<'month' | 'list'>('month')
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState(today)
  const [eventDates, setEventDates] = useState<Set<string>>(new Set())
  const [registeredDates, setRegisteredDates] = useState<Set<string>>(new Set())
  const [registeredEventIds, setRegisteredEventIds] = useState<Set<string>>(new Set())
  const [allEvents, setAllEvents] = useState<Event[]>([])
  const [dayEvents, setDayEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      getEvents(),
      getEventsByDate(selected),
      getMyRegisteredDates(),
      getMyTickets(),
    ])
      .then(([list, dayList, dates, tickets]) => {
        const upcoming = list
          .filter((event) => event.date >= today)
          .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
        setAllEvents(upcoming)
        setEventDates(new Set(list.map((event) => event.date)))
        setRegisteredDates(new Set(dates))
        setRegisteredEventIds(new Set(tickets.map((item) => item.event.id)))
        setDayEvents(dayList)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load calendar')
        setLoading(false)
        finishRefresh(err)
      })
  }, [today, selected, role, refreshKey, finishRefresh])

  /** Moves the grid one month backward. */
  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear(viewYear - 1)
      setViewMonth(11)
    } else {
      setViewMonth(viewMonth - 1)
    }
  }

  /** Moves the grid one month forward. */
  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear(viewYear + 1)
      setViewMonth(0)
    } else {
      setViewMonth(viewMonth + 1)
    }
  }

  const blanks = new Date(viewYear, viewMonth, 1).getDay()
  const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: lastDay }, (_, i) => i + 1),
  ]

  const selectedLabel = (() => {
    const parsed = new Date(`${selected}T12:00:00`)
    if (Number.isNaN(parsed.getTime())) return selected
    return parsed.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
  })()

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            YOUR MONTH AT A GLANCE
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
            {MONTHS[viewMonth]} {viewYear}
          </h1>
        </div>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </header>

      {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}

      <div className="mb-5 grid grid-cols-2 gap-0.5 rounded-[13px] border border-orange/25 bg-[#efefec] p-0.5">
        <button
          type="button"
          className={`rounded-[10px] px-2 py-2 text-[11px] font-bold ${
            view === 'month'
              ? 'bg-white text-orange-dark shadow-[inset_0_0_0_1px_rgba(196,93,60,0.45),0_3px_10px_rgba(99,59,46,0.07)]'
              : 'text-muted'
          }`}
          onClick={() => setView('month')}
        >
          Month
        </button>
        <button
          type="button"
          className={`rounded-[10px] px-2 py-2 text-[11px] font-bold ${
            view === 'list'
              ? 'bg-white text-orange-dark shadow-[inset_0_0_0_1px_rgba(196,93,60,0.45),0_3px_10px_rgba(99,59,46,0.07)]'
              : 'text-muted'
          }`}
          onClick={() => setView('list')}
        >
          List
        </button>
      </div>

      {view === 'list' ? (
        allEvents.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center text-center text-[#b5b9c3]">
            <span className="grid size-16 place-items-center rounded-[20px] border border-orange/35 bg-white text-orange-dark">
              <CalendarIcon />
            </span>
            <h3 className="mt-3 mb-1 text-[17px] text-ink">No upcoming events</h3>
            <p className="max-w-[250px] text-[13px] leading-normal text-muted">
              Check back soon for more campus events.
            </p>
          </div>
        ) : (
          <ul className="grid gap-2.5">
            {allEvents.map((event) => (
              <li key={event.id}>
                <EventCard event={event} registered={registeredEventIds.has(event.id)} />
              </li>
            ))}
          </ul>
        )
      ) : (
        <>
          <div className="rounded-[18px] border border-orange/35 bg-white/90 p-4 shadow-[0_7px_20px_rgba(99,59,46,0.055)]">
            <div className="mb-[18px] flex items-center justify-between">
              <button
                type="button"
                className="grid size-[34px] place-items-center rounded-full border border-line text-[21px] text-ink"
                aria-label="Previous month"
                onClick={prevMonth}
              >
                ‹
              </button>
              <span className="text-sm font-bold text-ink">{MONTHS[viewMonth]}</span>
              <button
                type="button"
                className="grid size-[34px] place-items-center rounded-full border border-line text-[21px] text-ink"
                aria-label="Next month"
                onClick={nextMonth}
              >
                ›
              </button>
            </div>

            <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-[#a0a5b1]">
              {WEEKDAYS.map((day, index) => (
                <span key={`${day}-${index}`}>{day}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((day, index) => {
                if (day === null) {
                  return <div key={`blank-${index}`} className="aspect-square" />
                }
                const stamp = dateStamp(viewYear, viewMonth, day)
                const isSelected = stamp === selected
                const hasEvent = eventDates.has(stamp)
                const isRegistered = registeredDates.has(stamp)
                return (
                  <button
                    key={stamp}
                    type="button"
                    className={`relative grid aspect-square place-items-center rounded-xl text-xs ${
                      isSelected
                        ? 'bg-orange font-bold text-white'
                        : stamp === today
                          ? 'bg-[#f1ebe7] text-ink'
                          : 'text-ink'
                    }`}
                    onClick={() => {
                      setLoading(true)
                      setSelected(stamp)
                    }}
                  >
                    {day}
                    {isRegistered && (
                      <span
                        className="absolute top-0.5 right-0.5 grid size-2.5 place-items-center text-registered"
                        aria-hidden="true"
                      >
                        <RegisteredCheck className="size-2.5" />
                      </span>
                    )}
                    {hasEvent && (
                      <span
                        className={`absolute bottom-[5px] size-[3px] rounded-full ${
                          isSelected ? 'bg-white' : 'bg-orange'
                        }`}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mt-3.5 flex gap-3.5 text-[8px] text-muted">
              <span className="flex items-center gap-1.5">
                <i className="block size-1.5 rounded-full bg-orange" /> Event
              </span>
              {role === 'student' && (
                <span className="flex items-center gap-1.5 text-registered">
                  <RegisteredCheck className="size-2.5" /> Registered
                </span>
              )}
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-1">
              <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
                SELECTED DAY
              </span>
              <h2 className="mt-0.5 text-[21px] font-extrabold tracking-[-0.03em] text-ink">
                {selectedLabel}
              </h2>
            </div>

            {loading && <SkeletonCards />}

            {!loading && dayEvents.length === 0 && (
              <div className="flex min-h-[220px] flex-col items-center justify-center text-center text-[#b5b9c3]">
                <span className="grid size-16 place-items-center rounded-[20px] border border-orange/35 bg-white text-orange-dark">
                  <CalendarIcon />
                </span>
                <h3 className="mt-3 mb-1 text-[17px] text-ink">No plans yet</h3>
                <p className="max-w-[250px] text-[13px] leading-normal text-muted">
                  A good day to try something new.
                </p>
              </div>
            )}

            {!loading && dayEvents.length > 0 && (
              <ul className="mt-[11px] grid gap-2.5">
                {dayEvents.map((event) => (
                  <li key={event.id}>
                    <EventCard
                      event={event}
                      registered={registeredEventIds.has(event.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </main>
  )
}
