/**
 * Single ticket card after RSVP. No QR.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import { useToast } from '../components/useToast'
import {
  cancelRegistration,
  getMyTickets,
  getUserById,
  type Event,
  type Rsvp,
} from '../lib/api'

/** Formats a check-in timestamp for the status badge. */
function formatCheckIn(iso: string) {
  return new Date(iso).toLocaleString()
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

/** Loads one ticket by RSVP id and shows it as a readable card. */
export function Ticket() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [ticket, setTicket] = useState<{ rsvp: Rsvp; event: Event } | null>(null)
  const [attendeeName, setAttendeeName] = useState('')
  const [resolvedId, setResolvedId] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const missingId = !id
  const loading = Boolean(id) && resolvedId !== id
  const showLoadError = Boolean(id) && resolvedId === id && Boolean(loadError)
  const showNotFound =
    missingId || (resolvedId === id && !loadError && (notFound || !ticket))

  useEffect(() => {
    if (!id) return

    getMyTickets()
      .then(async (tickets) => {
        const found = tickets.find((item) => item.rsvp.id === id)
        if (!found) {
          setNotFound(true)
          setTicket(null)
          setLoadError('')
          setResolvedId(id)
          finishRefresh()
          return
        }
        const user = await getUserById(found.rsvp.userId)
        setTicket(found)
        setAttendeeName(user?.name ?? '')
        setNotFound(false)
        setLoadError('')
        setResolvedId(id)
        finishRefresh()
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Could not load ticket')
        setTicket(null)
        setResolvedId(id)
        finishRefresh(err)
      })
  }, [id, refreshKey, finishRefresh])

  /** Cancels this ticket after confirm, then returns to My tickets. */
  async function handleCancelRegistration() {
    if (!ticket) return
    setCancelling(true)
    try {
      await cancelRegistration(ticket.rsvp.id)
      setConfirmCancel(false)
      showToast('Registration cancelled')
      navigate('/tickets')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not cancel', 'error')
    } finally {
      setCancelling(false)
    }
  }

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
        <p className="text-sm text-ink">Ticket not found</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-bold text-orange-dark underline">
          Back to Home
        </Link>
      </main>
    )
  }

  if (loading || !ticket) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-muted">Loading...</p>
      </main>
    )
  }

  const { rsvp, event } = ticket
  const isValid = !rsvp.checkedIn

  return (
    <main className="relative min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-8">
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

      <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
        YOUR TICKET
      </span>
      <h1 className="mt-0.5 mb-5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
        Admit one
      </h1>

      <article className="overflow-hidden rounded-[23px] border border-orange/35 bg-white/90 shadow-[0_16px_40px_rgba(49,49,49,0.09)]">
        <div className="flex items-center justify-between border-b border-orange bg-[#f7f6f2] px-[17px] py-[15px] text-[9px] font-extrabold tracking-[0.12em] text-orange-dark">
          <span>ADMIT ONE</span>
          {rsvp.checkedIn ? (
            <span className="rounded-full bg-[#f6dfd7] px-2 py-1 tracking-normal text-[#7e3524] normal-case">
              Checked in
              {rsvp.checkedInAt ? ` · ${formatCheckIn(rsvp.checkedInAt)}` : ''}
            </span>
          ) : (
            <span className="rounded-full bg-[#f6dfd7] px-2 py-1 tracking-normal text-[#7e3524] normal-case">
              Valid
            </span>
          )}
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
          {attendeeName && (
            <p className="mt-3 text-[13px] font-semibold text-ink">{attendeeName}</p>
          )}
        </div>

        <div
          className="mx-[18px] mt-1 mb-2 flex h-12 items-stretch justify-center gap-0.5 overflow-hidden"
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
      </article>

      {isValid && (
        <Button
          variant="danger"
          className="mt-3.5"
          disabled={cancelling}
          onClick={() => setConfirmCancel(true)}
        >
          Cancel registration
        </Button>
      )}

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel your registration?"
        message="Your spot will be released and this ticket will no longer be valid."
        confirmLabel="Yes, cancel registration"
        cancelLabel="Go back"
        destructive
        busy={cancelling}
        onConfirm={handleCancelRegistration}
        onCancel={() => setConfirmCancel(false)}
      />
    </main>
  )
}
