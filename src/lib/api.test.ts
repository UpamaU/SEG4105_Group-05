/**
 * Unit tests for mock API helpers, focused on cancelRegistration.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  cancelRegistration,
  checkInTicket,
  getMyTickets,
  getSpotsLeft,
  registerForEvent,
} from './api'
import { rsvps } from './mockData'

/** Clears shared in-memory RSVPs between tests. */
function resetRsvps() {
  rsvps.length = 0
}

describe('cancelRegistration', () => {
  beforeEach(() => {
    resetRsvps()
  })

  it('removes the RSVP and frees a spot', async () => {
    const rsvp = await registerForEvent('event-1')
    const spotsBefore = await getSpotsLeft('event-1')

    await cancelRegistration(rsvp.id)

    const tickets = await getMyTickets()
    const spotsAfter = await getSpotsLeft('event-1')

    expect(tickets.find((item) => item.rsvp.id === rsvp.id)).toBeUndefined()
    expect(spotsAfter).toBe(spotsBefore + 1)
  })

  it('throws when the RSVP id is unknown', async () => {
    await expect(cancelRegistration('rsvp-missing')).rejects.toThrow('RSVP not found')
  })

  it('throws when the ticket is already checked in', async () => {
    const rsvp = await registerForEvent('event-2')
    await checkInTicket(rsvp.ticketCode)

    await expect(cancelRegistration(rsvp.id)).rejects.toThrow(
      'Checked-in tickets cannot be cancelled',
    )
    expect(rsvps.some((item) => item.id === rsvp.id)).toBe(true)
  })
})
