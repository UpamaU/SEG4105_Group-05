# Database Requirements

> **Status:** implemented. The SQL is in `/sql` and `src/lib/api.ts` now uses Supabase. Differences from this checklist: IDs are uuids, and events use separate `event_date` and `event_time` columns instead of `starts_at`. Rules are enforced in `register_for_event()` / `check_in_ticket()` and in the API layer.

This document describes what the Supabase database must support for the campus events app (Gather). It is the checklist for replacing the in-memory mock data in `src/lib/api.ts` with real queries.

**Related docs:** [Software Components](COMPONENTS.md) · [System Architecture](ARCHITECTURE.md) · [Development Methodology](METHODOLOGY.md)

---

## 1. General

- No login yet, so disable RLS on all tables (or add open policies) and use only the **anon key** in the app.
- Keep `.env.local` out of the repo. Never use the `service_role` key in the app.
- All data is fake. Use made-up names and emails (like `maya@example.com`).
- Put the SQL in `/sql`:
  - `01_schema.sql`
  - `02_seed.sql`
  - `03_rsvp.sql`
  - `04_checkin.sql`
  - `05_attendance_report.sql`
- Merge the schema and seed into `main` **before** the app's Supabase swap, so the swap matches the real tables.
- Every in-memory function in `src/lib/api.ts` maps to a rule in section 4, so use that section as the checklist.

## 2. Auth and IDs

- All data functions get the current user from one helper: `getCurrentUser()` in `src/lib/currentUser.ts`. Until auth exists, the app uses the role buttons and mock users, and passes the current user's id into every query. **Do not rely on `auth.uid()` yet.**
- Auth will be added later. When it is, only `getCurrentUser()` changes, to read the Supabase session. So make `users.id` a **uuid that can equal `auth.users.id`**.
- The mock data uses text IDs like `event-5` and `user-1`. Uuids are fine for Supabase. Record which ID type is chosen so the app code can be adjusted.

## 3. Tables

### `users` (students and clubs in one table)

| Column | Notes |
|---|---|
| `id` | primary key (uuid) |
| `name` | required (club name for clubs, e.g. "Robotics Club") |
| `email` | required, unique |
| `role` | `'student'` or `'club'` |
| `bio` | text, club only (nullable) |
| `category` | club only (nullable), same 5 values as events |
| `contact_email` | club only (nullable) |
| `logo_url` | club only (nullable) |

### `events`

| Column | Notes |
|---|---|
| `id` | primary key |
| `club_id` | references `users(id)`, the organizer |
| `title`, `location` | required |
| `description` | optional |
| `starts_at` | timestamptz, required |
| `capacity` | int, at least 1 |
| `category` | required, one of `Social`, `Academic`, `Sports`, `Career`, `Arts` (CHECK constraint) |
| `created_at` | timestamptz default `now()`, used by the "Newest" sort |

### `rsvps`

| Column | Notes |
|---|---|
| `id` | primary key |
| `event_id` | references `events(id)` ON DELETE CASCADE |
| `user_id` | references `users(id)` ON DELETE CASCADE |
| `ticket_code` | unique, auto-generated (8 characters) |
| `created_at` | timestamptz default `now()` |
| (constraint) | unique on (`event_id`, `user_id`) so a student can't register twice |

### `checkins`

| Column | Notes |
|---|---|
| `id` | primary key |
| `rsvp_id` | unique, references `rsvps(id)` ON DELETE CASCADE |
| `checked_in_at` | timestamptz default `now()` |

### `saved_events`

| Column | Notes |
|---|---|
| `user_id` | references `users(id)` ON DELETE CASCADE |
| `event_id` | references `events(id)` ON DELETE CASCADE |
| (constraint) | primary key on (`user_id`, `event_id`) |

## 4. Business rules the queries need

### Registration (students only)

- **Register:** insert into `rsvps`. Fail on a duplicate, and fail if the event is full (RSVP count is at least capacity).
- **Cancel registration:** delete the student's own `rsvps` row. Reject if it already has a check-in.
- **Spots left:** capacity minus the RSVP count for the event.
- **My tickets:** the student's RSVPs with event details and checked-in status.
- **Registered dates (Calendar marker):** unique dates of `events.starts_at` for the student's RSVPs.

### Browsing events (both roles)

- Only **upcoming** events are shown (`starts_at` in the future).
- **Filters** (all optional and combinable): category, date range (from/to), location (case-insensitive contains), "has spots left" (RSVP count below capacity).
- **Search:** case-insensitive match on title, description and location, combined with the same filters.
- **Sort:**
  - `soonest` (default): `starts_at` ascending
  - `newest`: `created_at` descending
  - `popular`: RSVP count descending, ties broken by soonest
- **Event by id:** event details plus club name, RSVP count and spots left.

### Saved events (students only)

- Toggle (insert or delete), check whether an event is saved, and list saved events sorted by `starts_at`.

### Clubs (both roles can browse)

- **Browse clubs:** all `users` where `role = 'club'`, with an optional text query (name or bio, case-insensitive), an optional category, and a count of each club's upcoming events.
- **Club profile:** one club's name, bio, category, contact email and logo URL, plus their upcoming events.
- **Update club profile (club only, own profile):** name is required, and contact email must look like an email.

### Club event management (club only)

- **Create event:** all required fields, no past date, capacity at least 1, category required, `created_at` set automatically.
- **Update event:** only the club that owns it (`club_id` matches the current user). Same validation as create. **Capacity cannot go below the current RSVP count.**
- **Delete event:** only the owner. Must cascade to `rsvps`, `checkins` and `saved_events`.
- **My events:** the club's events (upcoming and past) with RSVP counts.

### Check-in and attendees (club only)

- **Check in:** look up the RSVP by `ticket_code` and insert into `checkins`. Fail for an unknown code and for an already-checked-in ticket. Return the student's name and the event.
- **Attendees for an event:** join `rsvps`, `users` and `checkins`. Return the student's name, ticket code, checked-in status and time.
- **Check-in count (X / Y):** checked-in RSVPs over total RSVPs for an event.
- **Recent check-ins:** the latest rows from `checkins` with student name and event title.
- Students must **not** be able to read attendee names or check-in data for other people.

## 5. Seed data (`02_seed.sql`)

- **Users:** 1 student (Maya Chen) plus 4 extra students, and **at least 4 clubs** across different categories (Robotics Club plus 3 more), so Browse Clubs and its category filter have something to show.
- **Events:** 6 to 8 events across the clubs, with different rooms and capacities, including 1 in the past, 1 today, and the rest upcoming. Use varied `created_at` values so the Newest sort is visible.
- **Categories:** use Social, Academic, Sports and Arts, but **no Career events**. The app's empty-state test relies on that.
- **Board Game Night:** 4 RSVPs from the extra students, 2 of them already checked in. It should also be the most popular event.
- **Maya Chen:** no RSVPs at the start.
- **Ticket codes:** unique, 8 characters.

## 6. Data deliverables

1. **Query scripts:** RSVP, check-in, and the attendance report. The report is a view named `attendance_report` with RSVP count, attended count and attendance rate per event.
2. **Data pipeline diagram:** app (React forms) → Supabase tables (`rsvps`, `checkins`) → SQL view (`attendance_report`) → report output.
3. **Hand-off:** when the tables are ready, share the project URL and anon key privately (never in the repo). Then `src/lib/api.ts` is swapped over to Supabase.
