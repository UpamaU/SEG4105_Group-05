-- 04_checkin.sql
-- Check-in query scripts: check_in_ticket() (used by the app) plus example queries.
-- Run after 03_rsvp.sql.

-- Checks in a ticket by code. Rejects unknown codes and tickets already checked in.
create or replace function check_in_ticket(p_code text)
returns table (rsvp_id uuid, ticket_code text, student_name text, event_title text, checked_in_at timestamptz)
language plpgsql
as $$
declare
  v_rsvp rsvps;
begin
  select * into v_rsvp from rsvps where rsvps.ticket_code = upper(trim(p_code));
  if v_rsvp.id is null then
    raise exception 'Ticket not found';
  end if;
  if exists (select 1 from checkins c where c.rsvp_id = v_rsvp.id) then
    raise exception 'Already checked in';
  end if;
  insert into checkins (rsvp_id) values (v_rsvp.id);
  return query
    select r.id, r.ticket_code, u.name, e.title, c.checked_in_at
    from rsvps r
    join users u on u.id = r.user_id
    join events e on e.id = r.event_id
    join checkins c on c.rsvp_id = r.id
    where r.id = v_rsvp.id;
end;
$$;

grant execute on function check_in_ticket(text) to anon, authenticated;

-- Example: attendees for one event with check-in status.
-- select u.name, r.ticket_code, c.checked_in_at
-- from rsvps r join users u on u.id = r.user_id left join checkins c on c.rsvp_id = r.id
-- where r.event_id = '00000000-0000-0000-0000-00000000e005';

-- Example: 10 most recent check-ins.
-- select u.name, e.title, c.checked_in_at
-- from checkins c join rsvps r on r.id = c.rsvp_id
-- join users u on u.id = r.user_id join events e on e.id = r.event_id
-- order by c.checked_in_at desc limit 10;
