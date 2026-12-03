# Events App (SEG4105 Group 05)

## Documentation

The following documents describe the campus events application's
components, architecture, and development methodology.

- [Software Components](docs/COMPONENTS.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Development Methodology](docs/METHODOLOGY.md)
- [Database Requirements](docs/DATABASE_REQUIREMENTS.md)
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
3. Create a `.env.local` file in the project root with the Supabase keys (ask a teammate for them, never commit this file):
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Open the localhost link shown in the terminal (usually http://localhost:5173).

### Other commands

- `npm run lint` runs ESLint (static analysis)
- `npm run build` creates a production build
