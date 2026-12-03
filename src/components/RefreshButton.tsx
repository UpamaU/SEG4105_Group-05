/**
 * Circular refresh icon button used on pages that load API data.
 */
type RefreshButtonProps = {
  onClick: () => void
  loading?: boolean
}

/** Circular arrows glyph for the refresh control. */
function RefreshIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12a9 9 0 1 1-2.6-6.3"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
      <path
        d="M21 3v6h-6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Small Gather-style icon button that spins while a refresh is in flight. */
export function RefreshButton({ onClick, loading = false }: RefreshButtonProps) {
  return (
    <button
      type="button"
      aria-label="Refresh"
      disabled={loading}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-orange/35 bg-white text-orange-dark shadow-[0_7px_20px_rgba(99,59,46,0.055)] disabled:opacity-45"
    >
      <span className={loading ? 'animate-spin' : undefined}>
        <RefreshIcon />
      </span>
    </button>
  )
}
