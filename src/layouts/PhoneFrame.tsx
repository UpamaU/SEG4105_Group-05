/**
 * Centers the app in a ~390px phone-style frame on desktop.
 * Top content inset is owned by StatusBarSpacer inside scroll areas / entry pages.
 */
import type { ReactNode } from 'react'

/** Wraps page content in a mobile-width shell with Gather chrome. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh place-items-center p-0 sm:p-6">
      <div
        className="flex h-svh w-full max-w-[390px] flex-col overflow-hidden bg-paper sm:h-[min(880px,calc(100svh-48px))] sm:rounded-[48px] sm:border-8 sm:border-[#2b2b29] sm:shadow-[0_30px_90px_rgba(36,34,27,0.28),0_0_0_2px_#c8c8c3,0_0_0_3px_#73736f]"
      >
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-linear-to-b from-white to-[#fafafa]">
          {children}
        </div>
      </div>
    </div>
  )
}
