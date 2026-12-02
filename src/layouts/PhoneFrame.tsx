/**
 * Centers the app in a ~390px phone-style frame on desktop.
 */
import type { ReactNode } from 'react'

/** Wraps page content in a mobile-width shell. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center p-0 sm:p-6">
      <div className="flex h-svh w-full max-w-[390px] flex-col overflow-hidden bg-white sm:h-[844px] sm:rounded-[2rem] sm:border sm:border-gray-200 sm:shadow-xl">
        {children}
      </div>
    </div>
  )
}
