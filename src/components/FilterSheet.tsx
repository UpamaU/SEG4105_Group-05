/**
 * Bottom-sheet filters and sort controls for Home and Search.
 */
import { useState } from 'react'
import type { EventSort } from '../lib/api'
import {
  DEFAULT_FILTERS,
  type EventFilters,
} from '../lib/eventFilters'
import { Button } from './Button'
import { Input } from './Input'

type FilterSheetProps = {
  values: EventFilters
  onApply: (values: EventFilters) => void
  onClose: () => void
}

/** Close "X" glyph for the sheet header. */
function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 7l10 10M17 7 7 17"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Phone-frame bottom sheet for date, location, spots, and sort.
 * Mount only when open so draft state resets from `values` without useEffect.
 */
export function FilterSheet({ values, onApply, onClose }: FilterSheetProps) {
  const [draft, setDraft] = useState<EventFilters>(values)

  /** Writes one draft field. */
  function updateDraft<K extends keyof EventFilters>(key: K, value: EventFilters[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div
      role="presentation"
      className="absolute inset-0 z-60 flex items-end bg-[rgba(32,29,27,0.52)] backdrop-blur-[4px]"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-sheet-title"
        className="w-full rounded-t-[25px] border border-orange/50 bg-paper px-[22px] pt-2.5 pb-6 shadow-[0_24px_70px_rgba(49,49,49,0.26)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-[18px] h-1 w-[42px] rounded-full bg-[#d8d0ca]" aria-hidden="true" />

        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
              REFINE EVENTS
            </span>
            <h2
              id="filter-sheet-title"
              className="mt-0.5 text-[21px] font-extrabold tracking-[-0.03em] text-ink"
            >
              Filters
            </h2>
          </div>
          <button
            type="button"
            className="grid size-[31px] place-items-center rounded-full bg-[#f3ede8] text-[#6f6259]"
            aria-label="Close filters"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <Input
              label="From"
              hint="Optional"
              type="date"
              value={draft.dateFrom}
              onChange={(e) => updateDraft('dateFrom', e.target.value)}
            />
            <Input
              label="To"
              hint="Optional"
              type="date"
              value={draft.dateTo}
              onChange={(e) => updateDraft('dateTo', e.target.value)}
            />
          </div>

          <Input
            label="Location"
            hint="Optional"
            type="text"
            placeholder="Building or campus area"
            value={draft.location}
            onChange={(e) => updateDraft('location', e.target.value)}
          />

          <div className="flex items-center justify-between gap-3 rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5">
            <span className="min-w-0">
              <strong className="block text-[13px] font-bold text-ink">Has spots left</strong>
              <small className="mt-0.5 block text-[11px] text-muted">
                Only show available events
              </small>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={draft.hasSpotsLeft}
              aria-label="Has spots left"
              className={`relative h-[21px] w-9 shrink-0 rounded-full transition-colors ${
                draft.hasSpotsLeft ? 'bg-orange' : 'bg-[#d8d1cc]'
              }`}
              onClick={() => updateDraft('hasSpotsLeft', !draft.hasSpotsLeft)}
            >
              <span
                className={`absolute top-[3px] size-[15px] rounded-full bg-white transition-[left] ${
                  draft.hasSpotsLeft ? 'left-[18px]' : 'left-[3px]'
                }`}
              />
            </button>
          </div>

          <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
            <span>Sort</span>
            <select
              value={draft.sort}
              className="w-full rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)]"
              onChange={(e) => updateDraft('sort', e.target.value as EventSort)}
            >
              <option value="soonest">Soonest</option>
              <option value="newest">Newest</option>
              <option value="popular">Most popular</option>
            </select>
          </label>
        </div>

        <div className="mt-5 grid gap-2">
          <Button
            variant="primary"
            onClick={() => {
              onApply(draft)
              onClose()
            }}
          >
            Apply filters
          </Button>
          <Button variant="ghost" onClick={() => setDraft(DEFAULT_FILTERS)}>
            Reset
          </Button>
        </div>
      </section>
    </div>
  )
}
