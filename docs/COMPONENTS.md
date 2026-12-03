# Software Components

## Overview

The campus events application centralizes event discovery, RSVPs,
ticketing, check-in, and attendance tracking for students and club
organizers.

This document defines the component responsibilities, directory
organization, dependencies, and external interfaces for the system.

## 1. Component Inventory

The directory organization below defines a location for each component
relative to the repository root.

| Component / Module | Directory / File Path | Primary Responsibility | Key Dependencies |
| :--- | :--- | :--- | :--- |
| Student pages | src/pages/ (Home, Search, Calendar, EventDetail, MyTickets, Ticket, Saved) | Display events, submit RSVPs, and show tickets | API layer, shared components |
| Organizer pages | src/pages/ (CreateEvent, EditEvent, MyEvents, Attendees, ScanTicket) | Provide event creation, ticket check-in, and attendee lists | API layer, shared components |
| Shared components | src/components/ | Reusable UI such as buttons, event cards, filters, and role guards | React, Tailwind CSS |
| Role selection | src/context/, src/lib/currentUser.ts | Store the chosen role (student or club) and supply the current user | React context |
| API layer | src/lib/api.ts | Validate input, enforce role rules, and read and write data | Supabase client |
| Supabase client | src/lib/supabaseClient.ts | Connect the app to the Supabase database | Supabase URL and anon key |
| RSVP and check-in logic | sql/03_rsvp.sql, sql/04_checkin.sql | Record RSVPs, prevent duplicates and overbooking, and record check-ins | Database tables |
| Attendance reporting | sql/05_attendance_report.sql | Produce attendance summaries per event | Events, RSVP and check-in data |
| Database definitions | sql/01_schema.sql, sql/02_seed.sql | Define tables and relationships, and load demo data | PostgreSQL (Supabase) |

These components represent logical responsibilities. They run together
in the browser and the Supabase database; the structure does not require
independently deployed services.

## 2. External Interfaces & APIs

### Input Interfaces

- Role choice (student or club) on the role selection screen.
- Requests to browse, search, and filter events and retrieve event details.
- Student RSVP submissions and ticket retrieval requests.
- Organizer submissions to create, update, or delete events.
- Ticket codes entered by the organizer on the Scan Ticket page.
- Organizer requests for attendee lists and attendance reports.

The web app communicates with Supabase over HTTPS through the Supabase
client.

### Output Interfaces

- Event listings and event details displayed in the app.
- Registration confirmations and tickets with a ticket code.
- Check-in success messages or rejection explanations.
- Attendee lists and attendance reports.
- Database writes for events, registrations, and attendance.
- Error messages that avoid exposing sensitive data.

### External Dependencies

The system requires:
- A web browser on the student's or organizer's phone or computer.
- A Supabase project (PostgreSQL database).

## 3. Scope Boundaries

Included:
- Student event discovery, RSVPs, and tickets with ticket codes.
- Organizer event creation, check-in by ticket code, and attendee lists.
- A role choice screen (no login).
- A cloud database with demo data.
- Mobile-first web access.

Excluded:
- Payments and ticket sales.
- Chat and social networking features.
- Integration with the university's official systems.
- Login and account creation, and analytics.
