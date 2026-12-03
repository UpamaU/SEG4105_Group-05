# Data Pipeline Diagram

![Data pipeline diagram](data_pipeline.png)

How event data flows from the app into Supabase and out as the attendance report (ELT: data is loaded raw, then transformed by SQL inside the database).

```mermaid
flowchart LR
    A["React app<br/>RSVP form, Scan Ticket form"] -->|"register_for_event()<br/>sql/03_rsvp.sql"| B[("rsvps")]
    A -->|"check_in_ticket()<br/>sql/04_checkin.sql"| C[("checkins")]
    D["Create Event form"] --> E[("events")]
    F[("users")]
    B --> G["attendance_report view<br/>sql/05_attendance_report.sql"]
    C --> G
    E --> G
    F --> G
    G --> H["Report output<br/>RSVP count, attended count, attendance rate per event"]
```

| Stage | What happens | Where |
|---|---|---|
| Extract / Load | Forms in the app write raw rows through `src/lib/api.ts` | `rsvps`, `checkins`, `events` tables |
| Transform | The view joins events, clubs, RSVPs and check-ins and calculates counts and rate | `sql/05_attendance_report.sql` |
| Output | `select * from attendance_report` returns one row per event | Supabase SQL Editor / report |

Validation happens at load time: `register_for_event()` rejects duplicates and full events, and `check_in_ticket()` rejects unknown and already-used codes.
