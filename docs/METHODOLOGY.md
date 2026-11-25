# Development Methodology

## Overview

This document defines the development lifecycle, version control
workflow, review criteria, and quality assurance strategy for
Team 5's campus events application.

## 1. Software Development Lifecycle (SDLC)

### Framework

The development approach is iterative and incremental within the
fixed 12-week project schedule.

Work is divided into manageable increments that are reviewed,
tested, and refined using feedback.

### Milestones

| Milestone | Target |
| :--- | :--- |
| Requirements and scope approved | Week 2 |
| Design approved | Week 4 |
| Working MVP | Week 7 |
| Testing with beta users | Week 9 |
| Deployment | Week 12 |

### Planning & Tracking

- Record tasks and defects as GitHub Issues.
- Include a clear description and acceptance criteria in each issue.
- Assign responsibility and prioritize work against project milestones.
- Organize work using To Do, In Progress, In Review, and Done columns.
- Link pull requests to the issues they address.
- Review workload and schedule risks regularly.

### Responsibilities

The Phase 1 RACI matrix distributes responsibilities across project
management, UX design, development, and DevOps/security.

- Project management coordinates scope, planning, and acceptance.
- UX design coordinates research, wireframes, and design approval.
- Development covers student features, organizer tools, and QR ticketing.
- DevOps/security covers backend infrastructure, databases, login,
  and security requirements.
- All team members contribute to testing and test reporting.
- Development and DevOps/security contribute to deployment and handover.

The team consists of four members working approximately 10 hours
per week each, with responsibilities shared across roles.

## 2. Version Control & Branching Strategy

### Workflow

Use GitHub Flow:

1. Update the local main branch.
2. Create a short-lived branch for a focused task.
3. Make and verify changes.
4. Commit with a descriptive message.
5. Push the branch to GitHub.
6. Open a pull request into main.
7. Review the changes and resolve feedback.
8. Merge the pull request.
9. Update local main and remove the merged branch.

### Branches

- main: stable, reviewed project content.
- feature/*: new functionality.
- fix/*: defect corrections.
- docs/*: documentation changes.

The documentation branch for Lab 8 is:
docs/architecture-and-methodology

### Commit Convention

Use a category followed by a clear description.

Examples:
- Feature: add event registration
- Fix: prevent duplicate check-in
- Docs: add components, architecture, and methodology specs
- Test: add invalid ticket checks

## 3. Code Review & Definition of Done (DoD)

A development task is complete when:

1. Its acceptance criteria are satisfied.
2. Relevant functionality runs locally without errors or regressions.
3. Applicable unit and integration tests pass.
4. README and technical documentation are updated where necessary.
5. The pull request is reviewed and feedback is addressed.
6. The change is merged into main.
7. The related issue is updated.

For documentation changes, completion requires:

1. All required sections are present and clearly written.
2. Component responsibilities and architectural explanations are consistent.
3. README links open the correct documents.
4. Mermaid diagrams render correctly on GitHub.
5. The documentation pull request is reviewed and merged.

## 4. Testing & Quality Assurance Strategy

### Unit Testing

Unit-test areas include:
- Event input validation.
- RSVP validation and duplicate registration handling.
- QR ticket validation.
- Duplicate check-in prevention.
- Attendance summary calculations.

Unit tests use tools appropriate to the selected application stack.
Coverage prioritizes validation, authorization, registration, and
check-in logic.

Phase 1 does not specify a numerical code coverage target.

### Integration and System Testing

End-to-end scenarios include:
- Create an account and log in.
- Create an event as an organizer and discover it as a student.
- RSVP and retrieve a QR ticket.
- Scan a valid ticket and verify the attendance report updates.
- Reject an invalid or previously used ticket.
- Deliver relevant event updates and reminders.
- Reject unauthorized organizer operations.

Test principal user journeys on both iOS and Android.
Include camera permissions, notification permissions, invalid input,
and network failure behavior.

### Performance Testing

Evaluate the Phase 1 targets:
- 300 concurrent users.
- Application loading below 3 seconds.
- Check-in below 5 seconds on at least 95% of scans.

Record the test environment, devices, workload, sample sizes,
and measured results.

### User Acceptance Testing

Use student and organizer scenarios covering all in-scope features.

Acceptance criteria:
- At least 95% of user acceptance test cases pass.
- No major bugs remain at deployment.
- All in-scope features behave according to the requirements.

### Security and Privacy

Security checks cover authentication, organizer authorization,
restricted data access, and protection of account and attendance data.

Keep secrets out of version control and use synthetic test data
where possible.

Review data handling against the project's privacy requirements.

### Defect and Risk Tracking

Record defects as GitHub Issues with:
- Reproduction steps.
- Expected behavior.
- Actual behavior.
- Severity.
- Relevant test environment.

Track the Phase 1 risks involving privacy, schedule pressure,
user adoption, and technical performance.

Prioritize issues affecting security, registration, check-in,
and deployment acceptance.
