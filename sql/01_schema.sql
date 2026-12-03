-- 01_schema.sql
-- Creates the Gather tables: users, events, rsvps, checkins, saved_events.
-- Run this first in the Supabase SQL Editor. It drops old tables, so it is safe to re-run.
-- No login in the MVP, so RLS is disabled and the app uses only the anon key.

drop view if exists attendance_report;
drop table if exists saved_events, checkins, rsvps, events, users cascade;

-- Students and clubs share one table. Bio/category/contact_email/logo_url are club-only.
create table users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null unique,
  role          text not null check (role in ('student', 'club')),
  bio           text,
  category      text check (category in ('Social', 'Academic', 'Sports', 'Career', 'Arts')),
  contact_email text,
  logo_url      text
);

-- Events are owned by a club. Date and time are split to keep the app simple.
create table events (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references users(id) on delete cascade,
  title       text not null,
  description text not null default '',
  location    text not null,
  event_date  date not null,
  event_time  time not null,
  capacity    int not null check (capacity >= 1),
  category    text not null check (category in ('Social', 'Academic', 'Sports', 'Career', 'Arts')),
  created_at  timestamptz not null default now()
);

-- One RSVP per student per event. ticket_code is the 8-character code on the ticket.
create table rsvps (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references events(id) on delete cascade,
  user_id     uuid not null references users(id) on delete cascade,
  ticket_code text not null unique default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
  created_at  timestamptz not null default now(),
  unique (event_id, user_id)
);

-- One check-in per RSVP.
create table checkins (
  id            uuid primary key default gen_random_uuid(),
  rsvp_id       uuid not null unique references rsvps(id) on delete cascade,
  checked_in_at timestamptz not null default now()
);

-- Bookmarked events.
create table saved_events (
  user_id  uuid not null references users(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  primary key (user_id, event_id)
);

-- MVP: no auth, so turn RLS off and let the anon key read/write.
alter table users        disable row level security;
alter table events       disable row level security;
alter table rsvps        disable row level security;
alter table checkins     disable row level security;
alter table saved_events disable row level security;

grant all on users, events, rsvps, checkins, saved_events to anon, authenticated;
