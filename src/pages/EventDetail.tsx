/**
 * Event details, RSVP, and ticket link for one event.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import { useToast } from '../components/useToast'
import { useRole } from '../context/useRole'
import { STATUS_BAR_BLEED_CLASS } from '../layouts/StatusBarSpacer'
import {
  cancelRegistration,
  deleteEvent,
  getClubForCurrentUser,
  getClubProfile,
  getEventById,
  getMyTickets,
  getSpotsLeft,
  isEventSaved,
  registerForEvent,
  toggleSavedEvent,
  type Event,
} from '../lib/api'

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

/** Bookmark glyph; filled when the event is saved. */
function BookmarkIcon({ saved }: { saved: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

/** Arrow glyph for the register CTA. */
function ArrowIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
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

/** Builds initials from a club or person name. */
function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Info row used for date, time, location, and spots. */
function InfoRow({
  label,
  value,
  children,
}: {
  label: string
  value: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] border border-orange/35 bg-white text-orange-dark">
        {children}
      </span>
      <p>
        <small className="mb-0.5 block text-[9px] font-extrabold tracking-[0.1em] text-[#9a9fac]">
          {label}
        </small>
        <strong className="block text-[13px] text-ink">{value}</strong>
      </p>
    </div>
  )
}

/** Loads one event and lets the student register or open their ticket. */
export function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { role } = useRole()
  const { showToast } = useToast()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [event, setEvent] = useState<Event | null>(null)
  const [clubId, setClubId] = useState('')
  const [clubName, setClubName] = useState('')
  const [spotsLeft, setSpotsLeft] = useState(0)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [checkedIn, setCheckedIn] = useState(false)
  const [resolvedId, setResolvedId] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [ownsEvent, setOwnsEvent] = useState(false)
  const [saved, setSaved] = useState(false)
  const [togglingSaved, setTogglingSaved] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const missingId = !id
  const loading = Boolean(id) && resolvedId !== id
  const showLoadError = Boolean(id) && resolvedId === id && Boolean(loadError)
  const showNotFound =
    missingId || (resolvedId === id && !loadError && (notFound || !event))

  useEffect(() => {
    if (!id) return

    Promise.all([
      getEventById(id),
      getMyTickets(),
      getSpotsLeft(id).catch(() => 0),
      isEventSaved(id).catch(() => false),
      role === 'club' ? getClubForCurrentUser() : Promise.resolve(null),
    ])
      .then(async ([found, tickets, spots, isSaved, currentClub]) => {
        if (!found) {
          setNotFound(true)
          setEvent(null)
          setOwnsEvent(false)
          setLoadError('')
          setResolvedId(id)
          finishRefresh()
          return
        }
        const club = await getClubProfile(found.clubId)
        const mine = tickets.find((item) => item.rsvp.eventId === found.id)
        setEvent(found)
        setClubId(club?.id ?? found.clubId)
        setClubName(club?.name ?? '')
        setSpotsLeft(spots)
        setTicketId(mine?.rsvp.id ?? null)
        setCheckedIn(mine?.rsvp.checkedIn ?? false)
        setSaved(isSaved)
        setOwnsEvent(Boolean(currentClub && found.clubId === currentClub.id))
        setNotFound(false)
        setLoadError('')
        setResolvedId(id)
        finishRefresh()
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Could not load event')
        setEvent(null)
        setResolvedId(id)
        finishRefresh(err)
      })
  }, [id, role, refreshKey, finishRefresh])

  /** Toggles the bookmark and shows a short toast. */
  async function handleToggleSaved() {
    if (!event || togglingSaved) return
    setTogglingSaved(true)
    try {
      const next = await toggleSavedEvent(event.id)
      setSaved(next)
      showToast(next ? 'Saved' : 'Removed from saved')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update saved', 'error')
    } finally {
      setTogglingSaved(false)
    }
  }

  /** RSVPs the current student and then offers a ticket link. */
  async function handleRegister() {
    if (!event) return
    setRegistering(true)
    setError('')
    setSuccess('')
    try {
      const rsvp = await registerForEvent(event.id)
      const spots = await getSpotsLeft(event.id)
      setTicketId(rsvp.id)
      setCheckedIn(false)
      setSpotsLeft(spots)
      setSuccess('You are registered.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register')
    } finally {
      setRegistering(false)
    }
  }

  /** Cancels the student's RSVP after confirm and refreshes spots. */
  async function handleCancelRegistration() {
    if (!event || !ticketId) return
    setCancelling(true)
    try {
      await cancelRegistration(ticketId)
      const spots = await getSpotsLeft(event.id)
      setTicketId(null)
      setCheckedIn(false)
      setSpotsLeft(spots)
      setSuccess('')
      setError('')
      setConfirmCancel(false)
      showToast('Registration cancelled')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not cancel', 'error')
    } finally {
      setCancelling(false)
    }
  }

  /** Deletes the owned event after confirm and returns to My Events. */
  async function handleDeleteEvent() {
    if (!event || !ownsEvent) return
    setDeleting(true)
    try {
      await deleteEvent(event.id)
      setConfirmDelete(false)
      showToast('Event deleted')
      navigate('/my-events')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete event', 'error')
    } finally {
      setDeleting(false)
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
        <p className="text-sm text-ink">Event not found</p>
        <Link to="/home" className="mt-4 inline-block text-sm font-bold text-orange-dark underline">
          Back to Home
        </Link>
      </main>
    )
  }

  if (loading || !event) {
    return (
      <main className="p-[22px]">
        <p className="text-sm text-muted">Loading...</p>
      </main>
    )
  }

  const isStudent = role === 'student'
  const isFull = spotsLeft <= 0
  const showViewTicket = isStudent && ticketId !== null
  const canCancel = isStudent && ticketId !== null && !checkedIn
  const showRegister = isStudent && !showViewTicket

  return (
    <main className={`relative min-h-full bg-linear-to-b from-white to-[#fafafa] ${isStudent ? 'pb-28' : 'pb-8'}`}>
      <div
        className={`relative h-[322px] overflow-hidden bg-linear-to-br from-[#cf6b48] to-[#8e3c27] px-[22px] pb-6 text-white ${STATUS_BAR_BLEED_CLASS}`}
      >
        <div className="relative z-2 flex items-center justify-between gap-3">
          <button
            type="button"
            className="flex items-center gap-1.5 text-sm font-bold"
            onClick={() => navigate(-1)}
          >
            <BackIcon /> Back
          </button>
          <div className="flex items-center gap-2">
            {isStudent && (
              <button
                type="button"
                className={`grid size-[29px] place-items-center rounded-[9px] border border-white/40 ${
                  saved ? 'bg-white text-orange-dark' : 'bg-white/20 text-white'
                }`}
                aria-label={saved ? 'Remove bookmark' : 'Save event'}
                disabled={togglingSaved}
                onClick={handleToggleSaved}
              >
                <BookmarkIcon saved={saved} />
              </button>
            )}
            <RefreshButton onClick={refresh} loading={refreshing} />
          </div>
        </div>
        <span
          className="absolute -top-[55px] -right-[45px] size-[230px] rounded-full border border-white/30"
          aria-hidden="true"
        />
        <span
          className="absolute right-8 -bottom-[72px] size-40 rounded-full border border-white/30 bg-white/8"
          aria-hidden="true"
        />
        <span className="absolute bottom-[83px] left-[22px] z-2 rounded-full bg-white/20 px-2.5 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase backdrop-blur-sm">
          {event.category}
        </span>
        <h1 className="absolute right-[22px] bottom-[23px] left-[22px] z-2 max-w-[330px] text-[35px] leading-[1.08] font-extrabold tracking-[-0.05em]">
          {event.title}
        </h1>
      </div>

      <div className="px-[22px] pt-[22px]">
        <div className="grid gap-4">
          <InfoRow label="DATE" value={formatLongDate(event.date)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="2" />
              <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </InfoRow>
          <InfoRow label="TIME" value={event.time}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
              <path d="M12 8v4.5l3 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </InfoRow>
          <InfoRow label="LOCATION" value={event.location}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 21s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="12" cy="11" r="2" stroke="currentColor" strokeWidth="2" />
            </svg>
          </InfoRow>
          <InfoRow label="SPOTS LEFT" value={`${spotsLeft}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="2" />
              <circle cx="16" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
              <path
                d="M3.5 18.5c1.2-2.4 3-3.6 5.5-3.6s4.3 1.2 5.5 3.6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </InfoRow>
        </div>

        <section className="mt-[25px] border-t border-orange/30 pt-[22px]">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            ABOUT THIS EVENT
          </span>
          <p className="mt-1.5 text-sm leading-[1.65] text-[#50586b]">{event.description}</p>
        </section>

        {clubName && clubId && (
          <Link
            to={`/club/${clubId}`}
            className="mt-[22px] flex items-center gap-3 rounded-2xl border border-orange/35 bg-white p-[13px]"
          >
            <div className="grid size-10 place-items-center overflow-hidden rounded-full bg-white text-[11px] font-bold text-orange-dark shadow-[inset_0_0_0_1px_var(--color-orange)]">
              {initials(clubName)}
            </div>
            <div>
              <small className="mb-0.5 block text-[9px] font-extrabold tracking-[0.1em] text-[#9a9fac]">
                ORGANIZED BY
              </small>
              <strong className="block text-[13px] text-ink underline-offset-2 hover:underline">
                {clubName}
              </strong>
            </div>
          </Link>
        )}

        {success && <p className="mt-4 text-sm font-semibold text-[#397350]">{success}</p>}
        {error && <p className="mt-4 text-sm font-semibold text-[#a34c39]">{error}</p>}

        {ownsEvent && (
          <div className="mt-[22px] grid gap-2.5">
            <Link
              to={`/event/${event.id}/attendees`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-orange bg-transparent px-[17px] py-4 text-[13px] font-bold text-orange-dark"
            >
              Attendees
            </Link>
            <Link
              to={`/event/${event.id}/edit`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-orange bg-transparent px-[17px] py-4 text-[13px] font-bold text-orange-dark"
            >
              Edit event
            </Link>
            <Button variant="danger" disabled={deleting} onClick={() => setConfirmDelete(true)}>
              Delete event
            </Button>
          </div>
        )}

        {canCancel && (
          <Button
            variant="danger"
            className="mt-[22px]"
            disabled={cancelling}
            onClick={() => setConfirmCancel(true)}
          >
            Cancel registration
          </Button>
        )}
      </div>

      {isStudent && (
        <div className="sticky bottom-0 z-10 mt-6 flex items-center justify-between border-t border-orange/30 bg-[rgba(250,250,248,0.95)] px-[18px] py-3 backdrop-blur-md">
          <div>
            <strong className="text-xl text-ink">{spotsLeft}</strong>
            <small className="text-[10px] text-muted"> spots left</small>
          </div>
          {showViewTicket ? (
            <Link
              to={`/ticket/${ticketId}`}
              className="inline-flex items-center gap-[17px] rounded-[14px] border border-orange bg-transparent px-[17px] py-3.5 text-[13px] font-bold text-orange-dark"
            >
              View ticket <ArrowIcon />
            </Link>
          ) : showRegister ? (
            <Button
              variant="secondary"
              className="!w-auto gap-[17px]"
              disabled={registering || isFull}
              onClick={handleRegister}
            >
              {isFull ? 'Event full' : registering ? 'Registering…' : 'Save my spot'}
              {!isFull && !registering && <ArrowIcon />}
            </Button>
          ) : null}
        </div>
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

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this event?"
        message="This event will be removed from your club profile. This action cannot be undone."
        confirmLabel="Yes, delete event"
        cancelLabel="Go back"
        destructive
        busy={deleting}
        onConfirm={handleDeleteEvent}
        onCancel={() => setConfirmDelete(false)}
      />
    </main>
  )
}
