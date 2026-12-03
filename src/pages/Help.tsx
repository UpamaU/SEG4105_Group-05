/**
 * Expandable Help & FAQ answers for students and clubs.
 */
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

/** Chevron glyph that rotates when an FAQ item is open. */
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
    >
      <path
        d="m9 6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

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

const FAQ_ITEMS = [
  {
    question: 'How do I register for an event?',
    answer:
      'Open any event, then tap Register. Your spot is saved right away and a ticket appears under Profile → My tickets.',
  },
  {
    question: 'How do I cancel a registration?',
    answer:
      'Open the event or your ticket and choose Cancel registration. Your spot is released and the ticket is removed.',
  },
  {
    question: 'Where can I find my tickets?',
    answer:
      'Go to Profile, then My tickets. Upcoming registrations show there until the event date passes.',
  },
  {
    question: 'What do I show at the door?',
    answer:
      'Open your ticket from My tickets. A club organizer can check you in from Scan Ticket or the attendee list.',
  },
  {
    question: 'How do clubs create an event?',
    answer:
      'Switch to the club role, open Profile, and tap Create Event. Fill in the details and save to publish it on campus.',
  },
  {
    question: 'How do clubs edit or remove an event?',
    answer:
      'From Profile, open My Events. Choose an event to edit its details or delete it from your club listing.',
  },
  {
    question: 'How do clubs check in attendees?',
    answer:
      'Use Scan Ticket from Profile, or open an event’s attendee list and mark people as checked in manually.',
  },
  {
    question: 'Can I switch between student and club?',
    answer:
      'Yes. Open Settings from your profile and choose Switch role to return to the role picker.',
  },
]

/** One expandable FAQ row with an accessible toggle button. */
function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string
  answer: string
  open: boolean
  onToggle: () => void
}) {
  const panelId = useId()

  return (
    <div className="rounded-[14px] border border-orange/35 bg-white p-[14px]">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 text-left text-[11px] font-bold text-ink"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span>{question}</span>
        <ChevronIcon open={open} />
      </button>
      <p
        id={panelId}
        hidden={!open}
        className="mt-2.5 text-[10px] leading-[1.55] text-muted"
      >
        {answer}
      </p>
    </div>
  )
}

/** Help screen with a short list of expandable questions. */
export function Help() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to="/settings"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          SUPPORT
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Help & FAQ
        </h1>
      </header>

      <div className="grid gap-2.5">
        {FAQ_ITEMS.map((item, index) => (
          <FaqItem
            key={item.question}
            question={item.question}
            answer={item.answer}
            open={openIndex === index}
            onToggle={() => setOpenIndex(openIndex === index ? -1 : index)}
          />
        ))}
      </div>
    </main>
  )
}
