/**
 * Static Terms & Privacy placeholder for the class demo.
 */
import { Link } from 'react-router-dom'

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

/** Short legal copy clarifying this is a demo with fake data. */
export function Legal() {
  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to="/settings"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          APP INFORMATION
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Terms & Privacy
        </h1>
      </header>

      <section>
        <h2 className="mt-1 text-[15px] font-bold text-ink">Demo terms</h2>
        <p className="mt-[7px] text-[11px] leading-[1.7] text-muted">
          Gather is a class demo. Event listings, tickets, club profiles, and check-ins use fake
          in-memory data and are not real campus services.
        </p>

        <h2 className="mt-5 text-[15px] font-bold text-ink">Privacy</h2>
        <p className="mt-[7px] text-[11px] leading-[1.7] text-muted">
          This prototype does not collect, store, or transmit personal information. Nothing you
          enter is sent to a server; demo data stays in the current browser session.
        </p>
      </section>
    </main>
  )
}
