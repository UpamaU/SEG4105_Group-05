# Dynamic Analysis Report

## 1. Runtime behaviour
The API test suite (`docs/TEST_REPORT.md`, 16 of 16 passed) exercises the running code against the live Supabase database, including duplicate RSVP, full events, check-in rules and cascade delete.

## 2. Performance and quality (Lighthouse)
Tool: Google Lighthouse 13.5 in Chrome DevTools, run on 3 Dec 2026 against the production build (`npm run build`, `npm run preview`) at `/role`. Settings: emulated Moto G Power, slow 4G throttling, initial page load.

| Category | Score (out of 100) |
|---|---|
| Performance | 93 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 82 |

| Metric | Target | Result |
|---|---|---|
| First Contentful Paint | under 3 s | 2.6 s |
| Largest Contentful Paint | under 3 s | 2.6 s |
| Total Blocking Time | n/a | 30 ms |
| Cumulative Layout Shift | n/a | 0 |
| Speed Index | n/a | 2.6 s |

The app loads in 2.6 s on an emulated mid-range phone over slow 4G, which meets the Phase 1 target of under 3 seconds. Across three runs, Performance scored 87 to 93; the variation came from Total Blocking Time, which changes between runs.

**Findings:**
- Performance: render-blocking requests (est. 1,050 ms savings) and about 122 KiB of unused JavaScript. Not fixed, since the load target is met.
- SEO (82): no meta description and an invalid `robots.txt`. This is not a priority for a mobile app prototype.

Add the Lighthouse screenshot here when assembling the final report.

## 3. Known limitation
The 300-concurrent-user target was not load tested.
