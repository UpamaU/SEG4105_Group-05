/**
 * Lets the user pick student or club with no login.
 */
import { useNavigate } from 'react-router-dom'
import { useRole, type Role } from '../context/useRole'
import { StatusBarSpacer } from '../layouts/StatusBarSpacer'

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

/** Arrow glyph for role cards. */
function ArrowIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

/** User glyph for the student role card. */
function UserIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="2.15" />
      <path
        d="M5 19.5c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Spark glyph for the club role card. */
function SparkIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 13.8 9H19.5l-4.5 3.4 1.7 5.6L12 14.8 7.3 18l1.7-5.6L4.5 9h5.7L12 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Two role cards that set RoleContext then go home. */
export function RoleSelect() {
  const { setRole } = useRole()
  const navigate = useNavigate()

  /** Saves the chosen role and opens the home tab. */
  function continueAs(role: Role) {
    setRole(role)
    navigate('/home')
  }

  return (
    <main className="flex h-full min-h-0 flex-1 flex-col bg-linear-to-b from-white to-[#fafafa] px-[22px] pb-7">
      <StatusBarSpacer />
      <button
        type="button"
        className="flex items-center gap-1.5 self-start text-sm font-bold text-ink"
        onClick={() => navigate('/')}
      >
        <BackIcon /> Back
      </button>

      <div className="my-auto">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          WELCOME TO GATHER
        </span>
        <h1 className="mt-2 mb-2.5 max-w-[315px] text-[36px] leading-[1.1] font-extrabold tracking-[-0.045em] text-ink">
          How will you use the app?
        </h1>
        <p className="mb-[30px] leading-normal text-muted">
          Choose a role to personalize your campus experience.
        </p>

        <button
          type="button"
          className="mt-3 grid w-full grid-cols-[auto_1fr_auto] items-center gap-3.5 rounded-[18px] border border-orange/40 bg-linear-to-br from-white to-warm-wash p-4 text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
          onClick={() => continueAs('student')}
        >
          <span className="grid size-12 place-items-center rounded-[14px] border border-orange/35 bg-white text-orange-dark shadow-[0_5px_18px_rgba(49,49,49,0.07)]">
            <UserIcon />
          </span>
          <span>
            <strong className="mb-1 block text-[15px] font-bold text-ink">I&apos;m a student</strong>
            <small className="block text-xs text-muted">Find events and save your spot</small>
          </span>
          <ArrowIcon />
        </button>

        <button
          type="button"
          className="mt-3 grid w-full grid-cols-[auto_1fr_auto] items-center gap-3.5 rounded-[18px] border border-orange/35 bg-white/90 p-4 text-left shadow-[0_7px_20px_rgba(99,59,46,0.055)]"
          onClick={() => continueAs('club')}
        >
          <span className="grid size-12 place-items-center rounded-[14px] border border-orange/35 bg-white text-orange-dark shadow-[0_5px_18px_rgba(49,49,49,0.07)]">
            <SparkIcon />
          </span>
          <span>
            <strong className="mb-1 block text-[15px] font-bold text-ink">I represent a club</strong>
            <small className="block text-xs text-muted">Create and manage events</small>
          </span>
          <ArrowIcon />
        </button>
      </div>

      <p className="text-center text-xs text-muted">You can switch roles anytime from your profile.</p>
    </main>
  )
}
