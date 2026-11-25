# Software Components

## Overview

The campus events application centralizes event discovery, RSVPs,
QR ticketing, check-in, notifications, and attendance tracking for
students and club organizers.

This document defines the component responsibilities, directory
organization, dependencies, and external interfaces for the system.

## 1. Component Inventory

The directory organization below defines a location for each component
relative to the repository root.

| Component / Module | Directory / File Path | Primary Responsibility | Key Dependencies |
| :--- | :--- | :--- | :--- |
| Student interface | mobile/src/student/ | Display events, submit RSVPs, show QR tickets, and display reminders | Authentication, event management, registration, notifications |
| Organizer interface | mobile/src/organizer/ | Provide event creation, QR scanning, attendance reports, and analytics | Authentication, event management, check-in, reporting |
| Mobile API client | mobile/src/api/ | Send backend requests and handle responses and connection errors | HTTPS connectivity, backend API |
| Authentication and authorization | backend/src/auth/ | Support account creation and login, and enforce access permissions | Account data, authentication mechanism, data access |
| Event management | backend/src/events/ | Validate, create, retrieve, and update club events | Organizer authorization, data access |
| RSVP and ticketing | backend/src/registrations/ | Record RSVPs and associate registrations with QR tickets | Authentication, event records, QR generation, data access |
| QR scanner interface | mobile/src/scanner/ | Capture and decode tickets using the device camera | Camera permissions, QR scanning library, mobile API client |
| Check-in service | backend/src/checkin/ | Validate tickets, prevent duplicate check-ins, and record attendance | Authorization, event and registration records, data access |
| Notifications and reminders | backend/src/notifications/ | Deliver relevant event updates and reminders | Event and registration records, notification delivery service |
| Attendance reporting | backend/src/reports/ | Produce attendance summaries and analytics for authorized organizers | Authorization, event records, registration and attendance data |
| Data access | backend/src/data/ | Read and write accounts, events, registrations, and attendance records | Secure cloud database |
| Database definitions | database/ | Define data structures, relationships, and schema changes | Database management system |

These components represent logical responsibilities. Multiple components
may share an application process; the structure does not require
independently deployed microservices.

## 2. External Interfaces & APIs

### Input Interfaces

- Account creation and login information from students and organizers.
- Requests to browse events and retrieve event details.
- Student RSVP submissions and ticket retrieval requests.
- Organizer submissions to create or update events.
- QR ticket data captured through the organizer's camera.
- Organizer requests for attendance reports and analytics.
- Scheduled reminder triggers and event update triggers.

The mobile client uses an HTTPS API to communicate with backend
services for authentication, events, registration, ticket validation,
and reporting.

### Output Interfaces

- Event listings and event details displayed in the mobile application.
- Registration confirmations and QR tickets.
- Check-in success messages or rejection explanations.
- Event update notifications and reminders.
- Attendance reports and analytics.
- Database writes for accounts, events, registrations, and attendance.
- Operational error messages and logs that avoid exposing sensitive data.

### External Dependencies

The system requires:
- A cross-platform mobile framework supporting iOS and Android.
- Cloud hosting for backend services.
- A secure database.
- QR generation and scanning libraries.
- Device camera access.
- A notification delivery mechanism.

## 3. Scope Boundaries

Included:
- Student event discovery, RSVPs, QR tickets, and reminders.
- Organizer event creation, check-in, reports, and analytics.
- Secure account creation and login.
- A cloud backend and database.
- Cross-platform mobile access.

Excluded:
- Payments and ticket sales.
- Chat and social networking features.
- Integration with the university's official systems.
