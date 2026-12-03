-- 02_seed.sql
-- Fake demo data: 5 students, 4 clubs, 7 events, 4 RSVPs on Board Game Night (2 checked in).
-- Event dates are relative to today so the demo never goes stale. No Career events (empty-state test).
-- Run after 01_schema.sql.

insert into users (id, name, email, role, bio, category, contact_email) values
  ('00000000-0000-0000-0000-000000000001', 'Maya Chen',    'maya@example.com',   'student', null, null, null),
  ('00000000-0000-0000-0000-000000000002', 'Avery Patel',  'avery@example.com',  'student', null, null, null),
  ('00000000-0000-0000-0000-000000000003', 'Jordan Lee',   'jordan@example.com', 'student', null, null, null),
  ('00000000-0000-0000-0000-000000000004', 'Sofia Martin', 'sofia@example.com',  'student', null, null, null),
  ('00000000-0000-0000-0000-000000000005', 'Ethan Nguyen', 'ethan@example.com',  'student', null, null, null),
  ('00000000-0000-0000-0000-0000000000a1', 'Robotics Club', 'robotics@example.com', 'club',
    'We bring curious builders together through friendly robotics workshops, challenges, and social events.',
    'Academic', 'robotics@example.com'),
  ('00000000-0000-0000-0000-0000000000a2', 'Gee-Gees Run Club', 'run@example.com', 'club',
    'Social runs for every pace. Lace up and join us around campus.',
    'Sports', 'run@example.com'),
  ('00000000-0000-0000-0000-0000000000a3', 'Creative Collective', 'creative@example.com', 'club',
    'Student art, design, and performance across campus.',
    'Arts', 'creative@example.com'),
  ('00000000-0000-0000-0000-0000000000a4', 'Career Launch Society', 'career@example.com', 'club',
    'Resume clinics, industry panels, and networking nights for every major.',
    'Career', 'career@example.com');

insert into events (id, club_id, title, description, location, event_date, event_time, capacity, category, created_at) values
  ('00000000-0000-0000-0000-00000000e001', '00000000-0000-0000-0000-0000000000a1', 'Welcome Mixer',
    'Meet other students and club execs over snacks.', 'UCU Agora', current_date + 3, '18:00', 80, 'Social', now() - interval '30 days'),
  ('00000000-0000-0000-0000-00000000e002', '00000000-0000-0000-0000-0000000000a1', 'Robotics Workshop',
    'Build a line-following bot in one evening.', 'STEM 011', current_date + 7, '17:30', 24, 'Academic', now() - interval '20 days'),
  ('00000000-0000-0000-0000-00000000e003', '00000000-0000-0000-0000-0000000000a1', 'Late Night Study Hall',
    'Quiet rooms, coffee, and exam-week support.', 'Morisset Library', current_date + 11, '20:00', 120, 'Academic', now() - interval '15 days'),
  ('00000000-0000-0000-0000-00000000e004', '00000000-0000-0000-0000-0000000000a2', 'Campus 5K',
    'Casual run around campus. All paces welcome.', 'Tabaret Lawn', current_date - 10, '09:00', 200, 'Sports', now() - interval '60 days'),
  ('00000000-0000-0000-0000-00000000e005', '00000000-0000-0000-0000-0000000000a1', 'Board Game Night',
    'Bring a game or join a table already set up.', 'SITE C0136', current_date, '19:00', 40, 'Social', now() - interval '10 days'),
  ('00000000-0000-0000-0000-00000000e006', '00000000-0000-0000-0000-0000000000a3', 'Winter Showcase',
    'Demos, posters, and a small awards ceremony.', 'CRX C140', current_date + 25, '16:00', 60, 'Arts', now() - interval '5 days'),
  ('00000000-0000-0000-0000-00000000e007', '00000000-0000-0000-0000-0000000000a2', 'Sunday Social Run',
    'Easy 5 km loop followed by coffee.', 'Minto Field', current_date + 5, '10:00', 30, 'Sports', now() - interval '2 days');

-- Board Game Night: 4 RSVPs, 2 checked in (the most popular event).
insert into rsvps (id, event_id, user_id, ticket_code) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000e005', '00000000-0000-0000-0000-000000000002', 'BGN00001'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-00000000e005', '00000000-0000-0000-0000-000000000003', 'BGN00002'),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-00000000e005', '00000000-0000-0000-0000-000000000004', 'BGN00003'),
  ('00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-00000000e005', '00000000-0000-0000-0000-000000000005', 'BGN00004');

insert into checkins (rsvp_id, checked_in_at) values
  ('00000000-0000-0000-0000-0000000000b1', now() - interval '20 minutes'),
  ('00000000-0000-0000-0000-0000000000b2', now() - interval '10 minutes');
