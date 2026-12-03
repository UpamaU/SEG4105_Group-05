/**
 * Shared filter/sort state helpers for Home and Search.
 */
import type { EventSort } from './api'

/** Applied filter/sort values kept in page state. */
export type EventFilters = {
  dateFrom: string
  dateTo: string
  location: string
  hasSpotsLeft: boolean
  sort: EventSort
}

/** Default sheet values: no filters, soonest sort. */
export const DEFAULT_FILTERS: EventFilters = {
  dateFrom: '',
  dateTo: '',
  location: '',
  hasSpotsLeft: false,
  sort: 'soonest',
}

/** Counts sheet fields that differ from the defaults (for the badge). */
export function countActiveFilters(filters: EventFilters): number {
  let count = 0
  if (filters.dateFrom) count += 1
  if (filters.dateTo) count += 1
  if (filters.location.trim()) count += 1
  if (filters.hasSpotsLeft) count += 1
  if (filters.sort !== 'soonest') count += 1
  return count
}
