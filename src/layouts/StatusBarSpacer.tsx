/**
 * Fake status-bar spacer so page content clears the phone-frame top edge.
 */

/** Scrollable top inset height used across the phone frame (~52px). */
export const STATUS_BAR_HEIGHT_CLASS = 'h-[52px]'

/** Pulls a full-bleed hero up under the status-bar spacer. */
export const STATUS_BAR_BLEED_CLASS = '-mt-[52px] pt-[52px]'

/** Empty block that scrolls away with page content. */
export function StatusBarSpacer() {
  return <div className={`${STATUS_BAR_HEIGHT_CLASS} shrink-0`} aria-hidden="true" />
}
