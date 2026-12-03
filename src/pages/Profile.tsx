/**
 * Profile tab: student account summary or club public profile fields.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CategoryTag } from '../components/CategoryTag'
import { RefreshButton } from '../components/RefreshButton'
import { usePageRefresh } from '../components/usePageRefresh'
import { useRole } from '../context/useRole'
import {
  getClubForCurrentUser,
  getMyTickets,
  getSavedEvents,
  getUserForRole,
  type ClubProfile,
  type User,
} from '../lib/api'

/** Builds initials from a display name. */
function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Ticket glyph for the My tickets row. */
function TicketIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a1.5 1.5 0 0 0 0 3v1A2.5 2.5 0 0 1 17.5 16h-11A2.5 2.5 0 0 1 4 13.5v-1a1.5 1.5 0 0 0 0-3v-1Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 6v10" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" />
    </svg>
  )
}

/** Bookmark glyph for the Saved row. */
function BookmarkIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Plus glyph for Create Event. */
function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    </svg>
  )
}

/** Calendar glyph for My Events. */
function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Pencil glyph for Edit club profile. */
function EditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="m13.5 6.5 3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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

/** Chevron glyph for list rows. */
function ChevronIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

/** Gear glyph for the Settings row. */
function SettingsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 3.5v2.2M12 18.3V20.5M4.9 6.5l1.6 1.6M17.5 16l1.6 1.6M3.5 12h2.2M18.3 12H20.5M4.9 17.5l1.6-1.6M17.5 8l1.6-1.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Renders a circular club logo or initials fallback. */
function ClubLogo({ club, size = 'lg' }: { club: ClubProfile; size?: 'lg' | 'md' }) {
  const dim = size === 'lg' ? 'size-[72px] text-[20px]' : 'size-[62px] text-[19px]'
  if (club.logoUrl) {
    return (
      <img
        src={club.logoUrl}
        alt=""
        className={`${dim} shrink-0 rounded-full border border-[#d58b72] object-cover shadow-[0_7px_18px_rgba(110,52,34,0.2)]`}
      />
    )
  }
  return (
    <div
      className={`grid ${dim} shrink-0 place-items-center rounded-full border border-[#d58b72] bg-linear-to-br from-[#cf6c49] to-[#913e28] font-extrabold text-white shadow-[0_7px_18px_rgba(110,52,34,0.2)]`}
    >
      {initials(club.name)}
    </div>
  )
}

/** Shows the mock profile and role-specific buttons. */
export function Profile() {
  const { role, setRole } = useRole()
  const navigate = useNavigate()
  const { refreshKey, refreshing, refresh, finishRefresh } = usePageRefresh()
  const [loadedUser, setLoadedUser] = useState<User | null>(null)
  const [club, setClub] = useState<ClubProfile | null>(null)
  const [loadedTicketCount, setLoadedTicketCount] = useState(0)
  const [savedCount, setSavedCount] = useState(0)
  const user = role === 'student' ? loadedUser : null
  const ticketCount = role === 'student' ? loadedTicketCount : 0

  useEffect(() => {
    if (!role) return

    const profilePromise =
      role === 'club'
        ? getClubForCurrentUser().then(setClub)
        : getUserForRole(role).then((next) => {
            setLoadedUser(next)
            setClub(null)
          })

    const ticketsPromise =
      role === 'student'
        ? getMyTickets().then((list) => setLoadedTicketCount(list.length))
        : Promise.resolve()
    const savedPromise = getSavedEvents().then((list) => setSavedCount(list.length))

    Promise.all([profilePromise, ticketsPromise, savedPromise])
      .then(() => finishRefresh())
      .catch((err) => finishRefresh(err))
  }, [role, refreshKey, finishRefresh])

  /** Clears the role and returns to role select. */
  function switchRole() {
    setRole(null)
    navigate('/role')
  }

  return (
    <main className="flex min-h-full flex-col bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            YOUR SPACE
          </span>
          <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">Profile</h1>
        </div>
        <RefreshButton onClick={refresh} loading={refreshing} />
      </header>

      {role === 'student' && user && (
        <section className="flex items-center gap-4 rounded-[20px] border border-orange/75 bg-[radial-gradient(circle_at_92%_5%,rgba(196,93,60,0.16),transparent_32%),#fff] p-[19px] text-ink shadow-[0_13px_28px_rgba(99,59,46,0.1)]">
          <div className="grid size-[62px] shrink-0 place-items-center rounded-[20px] border border-[#d58b72] bg-linear-to-br from-[#cf6c49] to-[#913e28] text-[19px] font-extrabold text-white shadow-[0_7px_18px_rgba(110,52,34,0.2)]">
            {initials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[19px] font-bold">{user.name}</h2>
            <p className="mt-0.5 mb-1.5 text-xs text-muted">{user.email}</p>
            <span className="inline-block rounded-full bg-[#f8e9e4] px-2 py-1 text-[10px] font-bold text-orange-dark">
              Student
            </span>
          </div>
        </section>
      )}

      {role === 'club' && club && (
        <section className="rounded-[20px] border border-orange/75 bg-[radial-gradient(circle_at_92%_5%,rgba(196,93,60,0.16),transparent_32%),#fff] p-[19px] text-ink shadow-[0_13px_28px_rgba(99,59,46,0.1)]">
          <div className="flex items-center gap-4">
            <ClubLogo club={club} />
            <div className="min-w-0 flex-1">
              <h2 className="text-[19px] font-bold">{club.name}</h2>
              <div className="mt-1.5">
                <CategoryTag category={club.category} />
              </div>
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
      )}

      <div className="mt-6 grid gap-2.5">
        {role === 'student' && (
          <>
            <Link
              to="/tickets"
              className="grid w-full grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-[18px] border border-orange/35 bg-white/90 p-[15px] text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
            >
              <span className="grid size-11 place-items-center rounded-[13px] border border-orange/35 bg-white text-orange-dark">
                <TicketIcon />
              </span>
              <span>
                <strong className="block text-sm text-ink">My tickets</strong>
                <small className="mt-0.5 block text-[10px] text-muted">
                  {ticketCount
                    ? `${ticketCount} registration${ticketCount === 1 ? '' : 's'}`
                    : 'Your registrations will appear here'}
                </small>
              </span>
              <span className="grid size-[25px] place-items-center rounded-full bg-[#f0f1f5] text-[11px] font-bold text-ink">
                {ticketCount}
              </span>
              <ChevronIcon />
            </Link>

            <Link
              to="/saved"
              className="grid w-full grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-[18px] border border-orange/35 bg-white/90 p-[15px] text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
            >
              <span className="grid size-11 place-items-center rounded-[13px] border border-orange/35 bg-white text-orange-dark">
                <BookmarkIcon />
              </span>
              <span>
                <strong className="block text-sm text-ink">Saved</strong>
                <small className="mt-0.5 block text-[10px] text-muted">
                  {savedCount
                    ? `${savedCount} event${savedCount === 1 ? '' : 's'} bookmarked`
                    : 'Events you bookmarked'}
                </small>
              </span>
              <span className="grid size-[25px] place-items-center rounded-full bg-[#f0f1f5] text-[11px] font-bold text-ink">
                {savedCount}
              </span>
              <ChevronIcon />
            </Link>
          </>
        )}

        {role === 'club' && (
          <>
            <Link
              to="/profile/edit"
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] border border-orange/35 bg-white/90 p-[15px] text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
            >
              <span className="grid size-11 place-items-center rounded-[13px] border border-orange/35 bg-white text-orange-dark">
                <EditIcon />
              </span>
              <span>
                <strong className="block text-sm text-ink">Edit club profile</strong>
                <small className="mt-0.5 block text-[10px] text-muted">
                  Name, bio, category, and contact
                </small>
              </span>
              <ChevronIcon />
            </Link>

            <Link
              to="/my-events"
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] border border-orange/35 bg-white/90 p-[15px] text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
            >
              <span className="grid size-11 place-items-center rounded-[13px] border border-orange/35 bg-white text-orange-dark">
                <CalendarIcon />
              </span>
              <span>
                <strong className="block text-sm text-ink">My Events</strong>
                <small className="mt-0.5 block text-[10px] text-muted">
                  View, edit, or delete your events
                </small>
              </span>
              <ChevronIcon />
            </Link>

            <Link
              to="/create-event"
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] border border-orange/35 bg-white/90 p-[15px] text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
            >
              <span className="grid size-11 place-items-center rounded-[13px] border border-orange/35 bg-white text-orange-dark">
                <PlusIcon />
              </span>
              <span>
                <strong className="block text-sm text-ink">Create Event</strong>
                <small className="mt-0.5 block text-[10px] text-muted">
                  Draft a new campus event
                </small>
              </span>
              <ChevronIcon />
            </Link>

            <Link
              to="/scan"
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-[13px] border border-orange bg-transparent px-3 py-3 text-xs font-bold text-orange-dark"
            >
              <TicketIcon /> Scan Ticket
            </Link>
          </>
        )}
      </div>

      <section className="mt-[22px] border-t border-orange/30 pt-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          ABOUT
        </span>
        <p className="mt-1.5 text-xs leading-[1.65] text-muted">
          Gather helps students discover what is happening on campus and makes joining in simple.
        </p>
      </section>

      <Link
        to="/settings"
        className="mt-[18px] grid w-full grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-[15px] border border-orange/35 bg-white/90 p-[13px] text-left text-[11px] font-bold text-ink shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
      >
        <span className="grid size-[34px] place-items-center rounded-[10px] border border-orange/35 bg-white text-orange-dark">
          <SettingsIcon />
        </span>
        <span>Settings</span>
        <ChevronIcon />
      </Link>

      <button
        type="button"
        className="mt-2.5 grid w-full grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-[15px] border border-orange/35 bg-white/90 p-[13px] text-left text-[11px] font-bold text-ink shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
        onClick={switchRole}
      >
        <span className="grid size-[34px] place-items-center rounded-[10px] border border-orange/35 bg-white text-orange-dark">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="2" />
            <path
              d="M5 19.5c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span>Switch role</span>
        <ChevronIcon />
      </button>

      <p className="mt-6 text-center text-[10px] text-[#aaaebb]">Gather for Campus · Version 1.0</p>
    </main>
  )
}
