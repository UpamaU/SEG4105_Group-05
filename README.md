# Events App (SEG4105 Group 05)

## Documentation

The following documents describe the campus events application.
Note: the Components and Architecture docs describe the full Phase 1 design (QR tickets,
notifications). The MVP we built is smaller: no login, no QR, no notifications, no analytics.

- [Software Components](docs/COMPONENTS.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Development Methodology](docs/METHODOLOGY.md)
- [Database Requirements](docs/DATABASE_REQUIREMENTS.md)
- [Data Pipeline Diagram](docs/DATA_PIPELINE.md)
- [Test Report](docs/TEST_REPORT.md) (automated tests and UAT)
- [Static Analysis Report](docs/STATIC_ANALYSIS.md)
- [Dynamic Analysis Report](docs/DYNAMIC_ANALYSIS.md)
- [D.5 schedule risk simulation](docs/risk/) (`python D5_simulation.py` after `pip install -r docs/risk/requirements.txt`)


## Getting Started

**Prerequisites:** [Node.js](https://nodejs.org) 18 or higher.

1. Clone the repo:
   ```bash
   git clone https://github.com/UpamaU/SEG4105_Group-05.git
   cd SEG4105_Group-05
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the database: create a Supabase project, then in the Supabase SQL Editor run the scripts in `sql/` in order (`01_schema.sql` to `05_attendance_report.sql`). `02_seed.sql` loads the demo data.
4. Create a `.env.local` file in the project root with your project's URL and anon (publishable) key (never commit this file):
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```
6. Open the localhost link shown in the terminal (usually http://localhost:5173).

### Other commands

- `npm run lint` runs ESLint (static analysis)
- `npm test` runs the API tests against the Supabase database (needs `.env.local` and the SQL scripts applied)
- `npm run build` creates a production build
