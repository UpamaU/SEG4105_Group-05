/**
 * Horizontal All + category filter chips for Home and Search.
 */
import { CATEGORIES, type Category } from '../lib/api'

export type CategoryFilter = Category | 'All'

/** Chip row that highlights the selected category filter. */
export function CategoryChips({
  selected,
  onSelect,
}: {
  selected: CategoryFilter
  onSelect: (value: CategoryFilter) => void
}) {
  const options: CategoryFilter[] = ['All', ...CATEGORIES]

  return (
    <div className="flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((option) => {
        const isActive = option === selected
        return (
          <button
            key={option}
            type="button"
            aria-pressed={isActive}
            className={
              isActive
                ? 'shrink-0 rounded-full border border-orange bg-linear-to-b from-orange to-orange-dark px-3.5 py-2 text-xs font-bold text-white shadow-[0_8px_18px_rgba(143,63,39,0.16)]'
                : 'shrink-0 rounded-full border border-orange/40 bg-white px-3.5 py-2 text-xs font-bold text-[#8f4934]'
            }
            onClick={() => onSelect(option)}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
