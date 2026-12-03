/**
 * Small uppercase category label used on event cards and previews.
 */
import type { Category } from '../lib/api'

/** Renders a Gather-style category tag. */
export function CategoryTag({ category }: { category: Category }) {
  return (
    <span className="mb-0.5 inline-block text-[8px] font-extrabold tracking-[0.08em] text-orange-dark uppercase">
      {category}
    </span>
  )
}
