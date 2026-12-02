/**
 * Club ticket check-in via manual ticket code (camera scan not built).
 */
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useRole } from '../context/useRole'
import { checkInTicket } from '../lib/api'

/** Chevron-left glyph for the back control. */
function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 6 9 12l6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Ticket glyph for the scan frame. */
function TicketIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v1a1.5 1.5 0 0 0 0 3v1A2.5 2.5 0 0 1 17.5 16h-11A2.5 2.5 0 0 1 4 13.5v-1a1.5 1.5 0 0 0 0-3v-1Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 6v10" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" />
    </svg>
  )
}

/** Check glyph for recent check-ins. */
function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m5 12 5 5 9-10"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Club scan-ticket screen with manual code check-in. */
export function ScanTicket() {
  const { role } = useRole()
  const [ticketCode, setTicketCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState<string[]>([])

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Checks in an attendee by ticket code. */
  async function handleCheckIn() {
    const code = ticketCode.trim()
    setError('')
    if (!code) {
      setError('Ticket code is required')
      return
    }

    setSaving(true)
    try {
      const rsvp = await checkInTicket(code)
      setRecent((current) => [rsvp.ticketCode, ...current].slice(0, 5))
      setTicketCode('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not check in')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to="/profile"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          AT THE DOOR
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Scan ticket
        </h1>
      </header>

      <div className="relative mt-[18px] grid h-[280px] place-items-center overflow-hidden rounded-[22px] border border-orange bg-linear-to-br from-[#3b3933] to-[#22211e] text-white">
        <span
          className="pointer-events-none absolute inset-[34px] rounded-[22px] border-2 border-orange"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col items-center gap-1.5 px-6 text-center text-[#d3cbc6]">
          <span className="text-orange">
            <TicketIcon />
          </span>
          <strong className="text-sm text-white">Ready to check in</strong>
          <small className="max-w-[190px] text-[10px] text-[#9f9893]">
            Camera scan is not available yet. Enter a ticket code below.
          </small>
        </div>
      </div>

      <div className="mt-[17px]">
        <Input
          label="Ticket code"
          hint="Required"
          value={ticketCode}
          placeholder="Enter ticket code"
          onChange={(e) => setTicketCode(e.target.value)}
        />
      </div>

      {error && <p className="mt-3 text-sm text-[#a34c39]">{error}</p>}

      <Button className="mt-[18px]" disabled={saving} onClick={handleCheckIn}>
        {saving ? 'Checking in...' : 'Check in attendee'}
      </Button>

      <section className="mt-[26px]">
        <div className="mb-1">
          <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
            THIS SESSION
          </span>
          <h2 className="mt-0.5 text-[21px] font-extrabold tracking-[-0.03em] text-ink">
            Recent check-ins
          </h2>
        </div>

        {recent.length === 0 && (
          <p className="mt-3 text-xs text-muted">Checked-in tickets will appear here.</p>
        )}

        {recent.map((code, index) => (
          <div
            key={`${code}-${index}`}
            className="flex items-center gap-2.5 border-b border-line py-[11px]"
          >
            <span className="grid size-[30px] place-items-center rounded-full bg-[#e7f3eb] text-[#397350]">
              <CheckIcon />
            </span>
            <div>
              <strong className="block text-[11px] text-ink">{code}</strong>
              <small className="mt-0.5 block text-[8px] text-muted">Checked in just now</small>
            </div>
          </div>
        ))}
      </section>
    </main>
  )
}
