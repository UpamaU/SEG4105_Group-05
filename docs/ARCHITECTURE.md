# System Architecture

## Overview

This document describes the campus events application's architectural
style, component interactions, data flows, and design decisions.

The system brings event discovery, registration, QR ticketing,
check-in, and attendance information into one platform for students
and club organizers.

## 1. Architectural Style

### Pattern

Client-server architecture with logical presentation, application,
and data access layers.

- Presentation layer: mobile interfaces for students and organizers.
- Application layer: authentication, events, registration, ticketing,
  check-in, notifications, and reporting.
- Data access layer: access to account, event, registration, and
  attendance information in a secure cloud database.

### Rationale

A shared backend provides a consistent source of information for
students and organizers.

Separating user interfaces, application rules, and data access
improves maintainability and allows components to be tested
individually.

A cross-platform mobile approach supports iOS and Android while
reducing duplicated development effort for a four-person team.

The architecture uses logical modules without requiring each module
to be deployed as a separate service.

## 2. Component Interaction Diagram (Mermaid)

```mermaid
flowchart TD
    Student["Student"] --> Mobile["Cross-platform mobile app"]
    Organizer["Club organizer"] --> Mobile
    Camera["Device camera"] --> Mobile
    Mobile <-->|"HTTPS requests and responses"| API["Backend API and authorization"]
    API --> Events["Events and registrations"]
    API --> Checkin["QR validation and check-in"]
    API --> Reports["Attendance reports"]
    Events --> Data["Data access layer"]
    Checkin --> Data
    Reports --> Data
    Data --> DB[("Secure cloud database")]
    Events --> Notifications["Notifications and reminders"]
    Notifications --> Mobile
```

## 3. Data Flow & Execution Lifecycle

### Event Discovery and RSVP

1. Ingestion: a student requests available events through the mobile app.
2. Processing: the backend retrieves event information and returns it
   to the interface.
3. Registration: the student selects an event and submits an RSVP.
4. Validation: the backend verifies the student's identity and checks
   the registration request.
5. Persistence: the registration is saved and associated with a QR ticket.
6. Response: the application displays the confirmation and ticket.

### Event Creation

1. Ingestion: an organizer submits event details.
2. Processing: the backend verifies organizer permissions and validates
   the submitted information.
3. Persistence: the event is saved in the database.
4. Response: the organizer receives confirmation and students can
   discover the event.

### QR Check-In

1. Ingestion: an organizer scans a student's QR ticket using the
   device camera.
2. Processing: the backend verifies organizer permissions, ticket
   validity, the associated event, and the registration's check-in status.
3. Persistence: a valid first check-in is recorded as attendance.
4. Response: the application displays success or an explanation
   of why check-in was rejected.
5. Reporting: attendance summaries reflect the recorded check-in.

Invalid or duplicate scans must not create additional attendance records.

### Notifications and Reporting

1. An event update or scheduled reminder identifies relevant recipients.
2. The notification component delivers the update or reminder.
3. An organizer requests an attendance report.
4. The backend verifies authorization and retrieves the relevant records.
5. Attendance information is summarized and returned to the organizer.

## 4. Architecture Decision Records (ADRs)

### ADR-01: Cross-Platform Mobile Delivery

Context:
Students and organizers require access from both iOS and Android.
The project has a four-person team and a fixed 12-week schedule.

Decision:
Use a cross-platform mobile development approach.

Trade-offs:
Shared development reduces duplicated effort, but camera access,
notifications, and interface behavior still require platform-specific
testing.

### ADR-02: Shared Cloud Backend and Database

Context:
Event information, registrations, and attendance must remain consistent
across student and organizer devices.

Decision:
Use backend services and a secure shared cloud database.

Trade-offs:
Centralized information simplifies coordination but introduces
network dependency, hosting costs, and access-control responsibilities.

### ADR-03: Backend Validation of QR Check-In

Context:
A ticket must correspond to a valid registration, and repeated scans
must not inflate attendance totals.

Decision:
Validate tickets through the backend and record attendance only after
authorization, event, registration, and duplicate-check validations pass.

Trade-offs:
Central validation supports consistent attendance records but makes
network availability and response time important.

### ADR-04: Separate Presentation and Application Logic

Context:
Student and organizer interfaces share application data and rules
but provide different user interactions.

Decision:
Keep shared validation and authorization in backend components,
separate from mobile presentation logic.

Trade-offs:
This separation improves consistency and testability while requiring
well-defined request, response, and error-handling interfaces.

## 5. Quality Requirements

The Phase 1 report defines the following targets:
- Support 300 concurrent users.
- Application loading time below 3 seconds.
- QR check-in below 5 seconds on at least 95% of scans.
- At least 95% of user acceptance test cases pass.
- No major bugs at deployment.
- Protect student information according to the stated PIPEDA requirement.

Performance testing and user acceptance testing evaluate the system
against these requirements.
