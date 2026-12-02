/**
 * Bottom tab bar for the main app screens.
 */
import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/home', label: 'Home', icon: HomeIcon },
  { to: '/search', label: 'Search', icon: SearchIcon },
  { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
  { to: '/profile', label: 'Profile', icon: ProfileIcon },
] as const

/** Home tab glyph. */
function HomeIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Search tab glyph. */
function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.15" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    </svg>
  )
}

/** Calendar tab glyph. */
function CalendarIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="2.15" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    </svg>
  )
}

/** Profile tab glyph. */
function ProfileIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="2.15" />
      <path
        d="M5 19.5c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Renders four primary navigation links with icons. */
export function BottomNav() {
  return (
    <nav
      className="mt-auto grid grid-cols-4 border-t border-orange/30 bg-[rgba(250,250,248,0.95)] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md"
      aria-label="Main navigation"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 text-[9px] font-bold ${
                isActive ? 'text-orange-dark [&_svg]:text-orange' : 'text-nav-idle'
              }`
            }
          >
            <Icon />
            <span>{tab.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
