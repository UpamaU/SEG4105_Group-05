/**
 * First screen shown on launch.
 */
import { Link } from 'react-router-dom'

/** Spark glyph used in the welcome logo mark. */
function SparkIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 13.8 9H19.5l-4.5 3.4 1.7 5.6L12 14.8 7.3 18l1.7-5.6L4.5 9h5.7L12 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Arrow glyph for the get-started CTA. */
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

/** Splash with Gather welcome art and a path into role selection. */
export function Splash() {
  return (
    <main className="relative flex h-full min-h-0 flex-1 flex-col justify-end overflow-hidden bg-linear-to-b from-white to-[#f6f6f3] px-[26px] pt-[calc(max(env(safe-area-inset-top),3.5rem)+4px)] pb-11 text-ink">
      <span
        className="pointer-events-none absolute -top-[20%] -right-[65%] size-[430px] rounded-full border border-orange/30 shadow-[0_0_0_24px_rgba(196,93,60,0.035)]"
        aria-hidden="true"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[44%]" aria-hidden="true">
        <div className="absolute top-[calc(max(env(safe-area-inset-top),3.5rem)+10px)] left-[26px] grid size-[52px] place-items-center rounded-[17px] border border-orange bg-white text-orange-dark shadow-[0_12px_30px_rgba(125,58,38,0.14)]">
          <SparkIcon />
        </div>
        <span className="absolute top-[17%] right-[20%] size-[106px] rounded-full border-[30px] border-orange opacity-85" />
        <span className="absolute top-[31%] right-[5%] size-[38px] rounded-full border border-orange bg-white" />
      </div>

      <div className="relative z-1">
        <span className="mb-3.5 block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          YOUR CAMPUS, IN ONE PLACE
        </span>
        <h1 className="mb-[18px] text-[clamp(48px,15vw,64px)] leading-[0.98] font-extrabold tracking-[-0.065em]">
          Find your
          <br />
          people.
        </h1>
        <p className="mb-8 max-w-[330px] text-[17px] leading-[1.55] text-muted">
          Discover the events, clubs, and moments that make campus feel like home.
        </p>
        <Link
          to="/role"
          className="flex w-full items-center justify-between rounded-[17px] border border-orange bg-transparent px-[19px] py-[17px] font-bold text-orange-dark transition-[transform,background] duration-200 active:scale-[0.98]"
        >
          Get started
          <ArrowIcon />
        </Link>
      </div>
    </main>
  )
}
