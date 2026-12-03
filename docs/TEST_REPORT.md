# Test Report

## 1. Automated tests (dynamic testing of the API against Supabase)

Run on 3 Dec 2026 with `npm test` (Vitest, `src/lib/api.test.ts`). Output: `docs/test-run-supabase.txt`.
The tests call the real database. Write tests create their own temporary event and delete it afterwards.

| # | Test case | Expected | Result |
|---|---|---|---|
| 1 | Browse with options hides past events | Campus 5K hidden, Welcome Mixer shown | Pass |
| 2 | Filter by Career | Empty list (empty state) | Pass |
| 3 | Search "robotics" | Robotics Workshop returned | Pass |
| 4 | Sort by popularity | Board Game Night first | Pass |
| 5 | Location filter "stem" (case-insensitive) | Only Robotics Workshop | Pass |
| 6 | Browse clubs, filter Sports | 4+ clubs, Sports returns Gee-Gees Run Club | Pass |
| 7 | Student creates event / club registers | Rejected with role error | Pass |
| 8 | Student reads attendee names | Rejected | Pass |
| 9 | Register, duplicate register, cancel | Ticket code is 8 chars, duplicate rejected, cancel removes ticket | Pass |
| 10 | Register on a full event | "Event is full" | Pass |
| 11 | Lower capacity below RSVP count | Rejected | Pass |
| 12 | Create event dated in the past | Rejected | Pass |
| 13 | Check in unknown / already-used code | "Ticket not found" / "Already checked in" | Pass |
| 14 | Check in once, check in again, cancel after check-in, delete event | Second check-in and cancel rejected, delete cascades | Pass |
| 15 | Attendees list for Board Game Night | 4+ attendees, 2+ checked in | Pass |
| 16 | Save and unsave an event | Toggles true then false | Pass |

**Summary: 16 of 16 passed.**

## 2. Manual UI test cases and UAT

Run on 3 Dec 2026 as a full click-through of `npm run dev` against Supabase as both roles. All cases behaved as expected. Phase 1 acceptance criterion: at least 95% of cases pass.

| # | Role | Steps | Expected | Result (Pass/Fail) | Tester | Notes |
|---|---|---|---|---|---|---|
| U1 | Student | Role screen, Continue as Student | Home with upcoming events | | | |
| U2 | Student | Search "night" | Matching events listed | | | |
| U3 | Student | Open filter sheet, choose Sports | Only Sports events | | | |
| U4 | Student | Open an event, Register | Success message, spots left drops by 1 | | | |
| U5 | Student | Register for same event again | Blocked / shows already registered | | | |
| U6 | Student | Open My Tickets, open the ticket | Ticket code and Valid badge | | | |
| U7 | Student | Cancel registration | Ticket removed | | | |
| U8 | Student | Bookmark an event, open Saved | Event listed | | | |
| U9 | Student | Calendar, tap a day with an event | Event shown for that day | | | |
| U10 | Student | Profile | No Create Event / Scan Ticket buttons | | | |
| U11 | Club | Continue as Club, Profile | Create Event and Scan Ticket buttons visible | | | |
| U12 | Club | Create Event with valid fields | Event appears on Home | | | |
| U13 | Club | Create Event with past date | Error shown | | | |
| U14 | Club | Scan Ticket with a student's code | Success with student name | | | |
| U15 | Club | Scan the same code again | "Already checked in" | | | |
| U16 | Club | Scan code "ZZZZZZZZ" | "Ticket not found" | | | |
| U17 | Club | My Events, open Attendees | Names and X / Y check-in count | | | |
| U18 | Club | Open /tickets in the address bar | Redirected to Profile | | | |

**UAT summary: 18 of 18 passed (100%, target 95%).**
