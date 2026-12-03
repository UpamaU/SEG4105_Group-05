# Dynamic Analysis Report

## 1. Runtime behaviour
The API test suite (`docs/TEST_REPORT.md`, 16 of 16 passed) exercises the running code against the live Supabase database, including duplicate RSVP, full events, check-in rules and cascade delete.

## 2. Performance and quality (Lighthouse)
Tool: Google Lighthouse in Chrome DevTools, run on 3 Dec 2026 against the production build (`npm run build`, `npm run preview`) at `/role`.

| Category | Score (out of 100) |
|---|---|
| Performance | 92 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 82 |

Performance (92) is in Lighthouse's green band (90 to 100), which supports the Phase 1 target of the app loading in under 3 seconds. Lighthouse values are estimates and vary between runs.

SEO is lowest at 82. This is acceptable for a mobile app prototype that isn't meant to be found by search engines.

Add the Lighthouse screenshot here (for example `docs/lighthouse.png`) when assembling the final report.

## 3. Known limitation
The 300-concurrent-user target was not load tested.
