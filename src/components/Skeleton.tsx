/**
 * Pulsing placeholder shaped like an EventCard while lists load.
 */
/** Renders one EventCard-sized loading skeleton. */
export function Skeleton() {
  return (
    <div
      className="flex items-center gap-3.5 rounded-[18px] border border-line bg-white p-3"
      aria-hidden="true"
    >
      <span className="h-[82px] w-[76px] shrink-0 animate-pulse rounded-[10px] bg-[#eee8e4]" />
      <span className="grid w-full gap-2">
        <i className="block h-2.5 w-[35%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
        <i className="block h-3.5 w-[80%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
        <i className="block h-2.5 w-[60%] animate-pulse rounded-[10px] bg-[#eee8e4]" />
      </span>
    </div>
  )
}
