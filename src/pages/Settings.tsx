/**
 * App settings: about info, help/legal links, and switch role.
 */
import { Link, useNavigate } from 'react-router-dom'
import { useRole } from '../context/useRole'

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

/** Chevron-right glyph for list rows. */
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

/** Help circle glyph for Help & FAQ. */
function HelpIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.5" r="1" fill="currentColor" />
    </svg>
  )
}

/** Document glyph for Terms & Privacy. */
function LegalIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3.5h7.5L19 8v12.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M14 3.5V8h5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 12h6M9 16h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** User glyph for Switch role. */
function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5 19.5c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Shared row styles for settings list items. */
const rowClass =
  'grid w-full grid-cols-[auto_1fr_auto] items-center gap-[11px] border-b border-orange/35 p-[13px] text-left text-[11px] font-semibold text-ink last:border-b-0'

/** Preferences screen with links and role switch. */
export function Settings() {
  const { setRole } = useRole()
  const navigate = useNavigate()

  /** Clears the role and returns to role select. */
  function switchRole() {
    setRole(null)
    navigate('/role')
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to="/profile"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          PREFERENCES
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">Settings</h1>
      </header>

      <section className="overflow-hidden rounded-[18px] border border-orange/35 bg-white/90">
        <Link to="/help" className={rowClass}>
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#f5ece6] text-orange">
            <HelpIcon />
          </span>
          <span>Help & FAQ</span>
          <ChevronIcon />
        </Link>

        <Link to="/legal" className={rowClass}>
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#f5ece6] text-orange">
            <LegalIcon />
          </span>
          <span>Terms & Privacy</span>
          <ChevronIcon />
        </Link>

        <button type="button" className={rowClass} onClick={switchRole}>
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#f5ece6] text-orange">
            <UserIcon />
          </span>
          <span>Switch role</span>
          <ChevronIcon />
        </button>
      </section>

      <section className="mt-[22px] border-t border-orange/30 pt-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          ABOUT
        </span>
        <p className="mt-1.5 text-xs leading-[1.65] text-muted">
          Gather
          <br />
          Version 1.0.0 (demo)
        </p>
      </section>
    </main>
  )
}
