# Dynamic Analysis Report

## 1. Runtime behaviour (done)
The API test suite (`docs/TEST_REPORT.md`, 16 of 16 passed) exercises the running code against the live Supabase database, including duplicate RSVP, full events, check-in rules and cascade delete.

## 2. Performance (to do: Lighthouse)
Phase 1 targets: app loads in under 3 seconds, 300 concurrent users.

How to record it:
1. `npm run build` then `npm run preview`.
2. Open http://localhost:4173/role in Chrome, DevTools, Lighthouse tab, Mobile, Performance + Accessibility + Best practices, Analyze.
3. Save the report as `docs/lighthouse.html` and fill in the table.

| Metric | Target | Result |
|---|---|---|
| Performance score | | |
| First Contentful Paint | under 3 s | |
| Largest Contentful Paint | under 3 s | |
| Accessibility score | | |

The 300-concurrent-user target is not load tested; state it as a known limitation in the report.
