/**
 * Bottom tab bar for the main app screens.
 */
import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/home', label: 'Home' },
  { to: '/search', label: 'Search' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/profile', label: 'Profile' },
] as const

/** Renders four primary navigation links. */
export function BottomNav() {
  return (
    <nav className="mt-auto flex border-t border-gray-200 bg-white">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex-1 py-3 text-center text-xs font-medium ${
              isActive ? 'text-black' : 'text-gray-400'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
