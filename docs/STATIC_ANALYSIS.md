# Static Analysis Report

**Tool:** ESLint 10 with typescript-eslint, react-hooks and react-refresh rules (`npm run lint`).
**Also:** TypeScript strict compile (`npm run build` runs `tsc -b`).

| Run | Result | Evidence |
|---|---|---|
| Before fixes (Phase: UI scaffold) | Errors found (e.g. fast-refresh export rule, setState in effect) | `docs/eslint-before.txt` |
| After fixes | 0 errors, 0 warnings | `docs/eslint-after.txt` |
| After Supabase swap (3 Dec 2026) | 0 errors, 0 warnings | `docs/eslint-supabase.txt` |

`npm run build` (TypeScript compile + Vite build) also passes after the Supabase swap.

**Known limitation:** SonarCloud has not been run. Add it if the course requires a code-smell/duplication report.
