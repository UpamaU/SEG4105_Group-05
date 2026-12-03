# System Architecture

## Overview

This document describes the campus events application's architectural
style, component interactions, data flows, and design decisions.

The system brings event discovery, registration, ticketing, check-in,
and attendance information into one platform for students and club
organizers.

## 1. Architectural Style

### Pattern

Client-server architecture with logical presentation, application,
and data access layers.

- Presentation layer: mobile-first web pages for students and organizers
  (React pages and components in `src/pages` and `src/components`).
- Application layer: event, registration, ticketing, check-in, and
  reporting rules (`src/lib/api.ts` and the SQL functions in `sql/`).
- Data access layer: a Supabase (PostgreSQL) cloud database.

### Rationale

A shared backend provides a consistent source of information for
students and organizers.

Separating user interfaces, application rules, and data access
improves maintainability and allows components to be tested
individually.

A mobile-first web app runs on both iOS and Android through the
browser, which avoids duplicated development effort for a four-person
team.

The architecture uses logical modules without requiring each module
to be deployed as a separate service.

## 2. Component Interaction Diagram (Mermaid)

```mermaid
flowchart TD
    Student["Student"] --> App["Mobile-first web app (React)"]
    Organizer["Club organizer"] --> App
    App <-->|"HTTPS requests and responses"| API["API layer (api.ts)"]
    API --> Events["Events and registrations"]
    API --> Checkin["Ticket check-in"]
    API --> Reports["Attendance reports"]
    Events --> DB[("Supabase PostgreSQL database")]
    Checkin --> DB
    Reports --> DB
```

## 3. Data Flow & Execution Lifecycle

### Event Discovery and RSVP

1. Ingestion: a student requests available events through the app.
2. Processing: the API layer retrieves event information and returns it
   to the interface.
3. Registration: the student selects an event and submits an RSVP.
4. Validation: the database function checks for a duplicate RSVP and
   for available capacity.
5. Persistence: the registration is saved with a generated ticket code.
6. Response: the application displays the confirmation and ticket.

### Event Creation

1. Ingestion: an organizer submits event details.
2. Processing: the API layer verifies the organizer role and validates
   the submitted information.
3. Persistence: the event is saved in the database.
4. Response: the organizer receives confirmation and students can
   discover the event.

### Ticket Check-In

1. Ingestion: an organizer enters a student's ticket code on the
   Scan Ticket page.
2. Processing: the API layer verifies the organizer role, and the
   database function verifies the ticket code and the registration's
   check-in status.
3. Persistence: a valid first check-in is recorded as attendance.
4. Response: the application displays success or an explanation
   of why check-in was rejected.
5. Reporting: attendance summaries reflect the recorded check-in.

Invalid or duplicate check-ins must not create additional attendance records.

### Reporting

1. An organizer requests an attendance report.
2. The `attendance_report` view summarizes RSVPs and check-ins per event.
3. Attendance information is returned to the organizer.

## 4. Architecture Decision Records (ADRs)

### ADR-01: Mobile-First Web App

Context:
Students and organizers use both iOS and Android phones.
The project has a four-person team and a fixed 12-week schedule.

Decision:
Build a mobile-first web app with React, TypeScript and Tailwind CSS.

Trade-offs:
One codebase reaches every phone through the browser, but the app does
not have native device features and still needs testing on different
screen sizes.

### ADR-02: Shared Cloud Backend and Database

Context:
Event information, registrations, and attendance must remain consistent
across student and organizer devices.

Decision:
Use Supabase (PostgreSQL) as a shared cloud database.

Trade-offs:
Centralized information simplifies coordination but introduces
network dependency, hosting costs, and access-control responsibilities.

### ADR-03: Database Validation of Check-In

Context:
A ticket must correspond to a valid registration, and repeated check-ins
must not inflate attendance totals.

Decision:
Validate tickets in a database function (`check_in_ticket`) and record
attendance only after the ticket code and duplicate-check validations pass.
A unique constraint on `checkins.rsvp_id` backs this up.

Trade-offs:
Central validation supports consistent attendance records but makes
network availability and response time important.

### ADR-04: Separate Presentation and Application Logic

Context:
Student and organizer interfaces share application data and rules
but provide different user interactions.

Decision:
Pages only call functions in `src/lib/api.ts`, which holds the shared
validation and role checks, separate from the presentation code.

Trade-offs:
This separation improves consistency and testability while requiring
well-defined request, response, and error-handling interfaces.

## 5. Quality Requirements

The Phase 1 report defines the following targets:
- Support 300 concurrent users.
- Application loading time below 3 seconds.
- Check-in below 5 seconds on at least 95% of attempts.
- At least 95% of user acceptance test cases pass.
- No major bugs at deployment.
- Protect student information according to the stated PIPEDA requirement.

Performance testing and user acceptance testing evaluate the system
against these requirements.
