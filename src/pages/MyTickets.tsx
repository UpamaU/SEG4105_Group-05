/**
 * List of the current student's tickets.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import { getMyTickets, type Event, type Rsvp } from '../lib/api'

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Formats YYYY-MM-DD into a compact cover label like DEC 04. */
function shortDateLabel(date: string) {
  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase()
}

/** Formats YYYY-MM-DD into a long weekday date. */
function formatLongDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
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

/** Ticket glyph for the empty state. */
function TicketIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a1.5 1.5 0 0 0 0 3v1A2.5 2.5 0 0 1 17.5 16h-11A2.5 2.5 0 0 1 4 13.5v-1a1.5 1.5 0 0 0 0-3v-1Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 6v10" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" />
    </svg>
  )
}

/** Loads tickets and shows small cards that open the ticket page. */
export function MyTickets() {
  const navigate = useNavigate()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [tickets, setTickets] = useState<{ rsvp: Rsvp; event: Event }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')

  useEffect(() => {
    getMyTickets()
      .then((list) => {
        setTickets(list)
        setError('')
        setLoading(false)
        finishRefresh()
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load tickets')
        setLoading(false)
        finishRefresh(err)
      })
  }, [refreshKey, finishRefresh])

  const today = todayStamp()
  const visible = tickets.filter(({ event }) =>
    tab === 'upcoming' ? event.date >= today : event.date < today,
  )

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          className="flex items-center gap-1.5 text-sm font-bold text-ink"
          onClick={() => navigate(-1)}
        >
          <BackIcon /> Back
        </button>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </div>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          YOUR PLANS
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          My tickets
        </h1>
      </header>

      <div className="mb-5 grid grid-cols-2 gap-0.5 rounded-[13px] border border-orange/25 bg-[#efefec] p-0.5">
        <button
          type="button"
          className={`rounded-[10px] px-2 py-2 text-[11px] font-bold ${
            tab === 'upcoming'
              ? 'bg-white text-orange-dark shadow-[inset_0_0_0_1px_rgba(196,93,60,0.45),0_3px_10px_rgba(99,59,46,0.07)]'
              : 'text-muted'
          }`}
          onClick={() => setTab('upcoming')}
        >
          Upcoming
        </button>
        <button
          type="button"
          className={`rounded-[10px] px-2 py-2 text-[11px] font-bold ${
            tab === 'past'
              ? 'bg-white text-orange-dark shadow-[inset_0_0_0_1px_rgba(196,93,60,0.45),0_3px_10px_rgba(99,59,46,0.07)]'
              : 'text-muted'
          }`}
          onClick={() => setTab('past')}
        >
          Past
        </button>
      </div>

      {loading && <p className="text-sm text-muted">Loading...</p>}

      {error && <p className="mb-4 text-sm text-[#a34c39]">{error}</p>}

      {!loading && !error && visible.length === 0 && (
        <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
          <span className="grid size-16 place-items-center rounded-[20px] border border-orange/35 bg-white text-orange-dark">
            <TicketIcon />
          </span>
          <h3 className="mt-3 mb-1 text-[17px] font-bold text-ink">
            {tab === 'past' ? 'No past events' : 'No upcoming tickets'}
          </h3>
          <p className="mb-4 max-w-[250px] text-[13px] leading-normal text-muted">
            {tab === 'past'
              ? 'Events you attended will appear here.'
              : 'When you register for an event, your ticket will show up here.'}
          </p>
          {tab === 'upcoming' && (
            <Link to="/home" className="text-sm font-bold text-orange-dark underline">
              Browse events
            </Link>
          )}
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <ul className="grid gap-3.5">
          {visible.map(({ rsvp, event }) => (
            <li key={rsvp.id}>
              <Link
                to={`/ticket/${rsvp.id}`}
                className="block overflow-hidden rounded-[23px] border border-orange/35 bg-white/90 text-left shadow-[0_16px_40px_rgba(49,49,49,0.09)]"
              >
                <div className="flex items-center justify-between border-b border-orange bg-[#f7f6f2] px-[17px] py-[15px] text-[9px] font-extrabold tracking-[0.12em] text-orange-dark">
                  <span>ADMIT ONE</span>
                  <span className="rounded-full bg-[#f6dfd7] px-2 py-1 tracking-normal text-[#7e3524] normal-case">
                    {rsvp.checkedIn ? 'Checked in' : 'Confirmed'}
                  </span>
                </div>
                <div className="px-[18px] pt-5 pb-[17px]">
                  <span className="mb-5 inline-block rounded-[9px] bg-linear-to-br from-[#cf6b48] to-[#8e3c27] px-2 py-1.5 text-[10px] font-extrabold tracking-[0.08em] text-white">
                    {shortDateLabel(event.date)}
                  </span>
                  <h2 className="mb-1.5 text-[23px] tracking-[-0.04em] text-ink">{event.title}</h2>
                  <p className="text-[13px] leading-[1.55] text-muted">
                    {formatLongDate(event.date)} · {event.time}
                  </p>
                  <p className="text-[13px] leading-[1.55] text-muted">{event.location}</p>
                </div>
                <div
                  className="mx-[18px] mb-2 flex h-12 items-stretch justify-center gap-0.5 overflow-hidden"
                  aria-hidden="true"
                >
                  {Array.from({ length: 28 }, (_, i) => (
                    <i
                      key={i}
                      className="block bg-[#a94d32]"
                      style={{ width: `${(i % 3) + 1}px` }}
                    />
                  ))}
                </div>
                <span className="block pb-[18px] text-center font-mono text-xs tracking-[0.15em] text-muted">
                  {rsvp.ticketCode}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
