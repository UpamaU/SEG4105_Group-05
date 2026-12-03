/**
 * Deep green checkmark used for student Registered markers and tags.
 */

/** Inline SVG checkmark; size and color come from className (text-registered). */
export function RegisteredCheck({ className = 'size-3' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
