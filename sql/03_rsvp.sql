-- 03_rsvp.sql
-- RSVP query scripts: register_for_event() (used by the app) plus example queries.
-- Run after 02_seed.sql.

-- Registers a student for an event. Rejects unknown event, duplicate RSVP, and full events.
create or replace function register_for_event(p_event_id uuid, p_user_id uuid)
returns rsvps
language plpgsql
as $$
declare
  v_capacity int;
  v_taken    int;
  v_rsvp     rsvps;
begin
  select capacity into v_capacity from events where id = p_event_id for update;
  if v_capacity is null then
    raise exception 'Event not found';
  end if;
  if exists (select 1 from rsvps where event_id = p_event_id and user_id = p_user_id) then
    raise exception 'Already registered';
  end if;
  select count(*) into v_taken from rsvps where event_id = p_event_id;
  if v_taken >= v_capacity then
    raise exception 'Event is full';
  end if;
  insert into rsvps (event_id, user_id) values (p_event_id, p_user_id) returning * into v_rsvp;
  return v_rsvp;
end;
$$;

grant execute on function register_for_event(uuid, uuid) to anon, authenticated;

-- Example: spots left per upcoming event.
-- select e.title, e.capacity - count(r.id) as spots_left
-- from events e left join rsvps r on r.event_id = e.id
-- where e.event_date >= current_date group by e.id order by e.event_date;

-- Example: a student's tickets (replace the id).
-- select e.title, e.event_date, r.ticket_code, (c.id is not null) as checked_in
-- from rsvps r join events e on e.id = r.event_id left join checkins c on c.rsvp_id = r.id
-- where r.user_id = '00000000-0000-0000-0000-000000000001';
