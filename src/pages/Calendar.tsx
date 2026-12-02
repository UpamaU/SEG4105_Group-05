/**
 * Month calendar of events with a selected-day list.
 */
import { useEffect, useState } from 'react'
import { EventCard } from '../components/EventCard'
import { getEvents, getEventsByDate, type Event } from '../lib/api'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** Pads a number to two digits. */
function pad(n: number) {
  return String(n).padStart(2, '0')
}

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStamp() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Builds a YYYY-MM-DD stamp for a calendar cell. */
function dateStamp(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

/** Renders the current month grid and events for the selected day. */
export function Calendar() {
  const today = todayStamp()
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState(today)
  const [eventDates, setEventDates] = useState<Set<string>>(new Set())
  const [dayEvents, setDayEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getEvents().then((list) => {
      setEventDates(new Set(list.map((event) => event.date)))
    })
  }, [])

  useEffect(() => {
    getEventsByDate(selected).then((list) => {
      setDayEvents(list)
      setLoading(false)
    })
  }, [selected])

  /** Moves the grid one month backward. */
  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear(viewYear - 1)
      setViewMonth(11)
    } else {
      setViewMonth(viewMonth - 1)
    }
  }

  /** Moves the grid one month forward. */
  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear(viewYear + 1)
      setViewMonth(0)
    } else {
      setViewMonth(viewMonth + 1)
    }
  }

  const blanks = new Date(viewYear, viewMonth, 1).getDay()
  const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: lastDay }, (_, i) => i + 1),
  ]

  return (
    <main className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className="px-2 text-sm font-medium text-gray-500" onClick={prevMonth}>
          Prev
        </button>
        <h1 className="text-base font-semibold text-gray-900">
          {MONTHS[viewMonth]} {viewYear}
        </h1>
        <button type="button" className="px-2 text-sm font-medium text-gray-500" onClick={nextMonth}>
          Next
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] text-gray-400">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, index) => {
          if (day === null) {
            return <div key={`blank-${index}`} className="h-10" />
          }
          const stamp = dateStamp(viewYear, viewMonth, day)
          const isToday = stamp === today
          const isSelected = stamp === selected
          const hasEvent = eventDates.has(stamp)
          return (
            <button
              key={stamp}
              type="button"
              className={`flex h-10 flex-col items-center justify-center rounded-lg text-xs ${
                isSelected ? 'bg-gray-900 text-white' : isToday ? 'bg-gray-100 text-gray-900' : 'text-gray-800'
              }`}
              onClick={() => {
                setLoading(true)
                setSelected(stamp)
              }}
            >
              {day}
              {hasEvent && (
                <span
                  className={`mt-0.5 h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-gray-900'}`}
                />
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-4">
        {loading && <p className="text-sm text-gray-500">Loading...</p>}
        {!loading && dayEvents.length === 0 && (
          <p className="text-sm text-gray-500">No events on this day</p>
        )}
        {!loading && dayEvents.length > 0 && (
          <ul className="flex flex-col gap-3">
            {dayEvents.map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
