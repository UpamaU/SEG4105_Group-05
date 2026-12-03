-- 05_attendance_report.sql
-- Attendance report (the ELT output): one row per event with RSVP count, attended count, and rate.
-- Pipeline: app forms -> rsvps / checkins tables -> this view -> report.
-- Run after 04_checkin.sql.

create or replace view attendance_report as
select
  e.id         as event_id,
  e.title,
  e.event_date,
  u.name       as club_name,
  e.capacity,
  count(r.id)  as rsvp_count,
  count(c.id)  as attended_count,
  case when count(r.id) = 0 then 0
       else round(100.0 * count(c.id) / count(r.id), 1) end as attendance_rate_pct
from events e
join users u on u.id = e.club_id
left join rsvps r on r.event_id = e.id
left join checkins c on c.rsvp_id = r.id
group by e.id, u.name;

grant select on attendance_report to anon, authenticated;

-- Example: select * from attendance_report order by event_date;
