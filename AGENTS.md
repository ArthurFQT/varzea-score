# VárzeaScore Planning Guide

## Current Direction

- Work on feature branches only. Current branch: `feature/neon-game-flow`.
- Keep `main` stable; do not merge until build, lint, and the core manual flow pass.
- Prefer small modules over large files. A file should usually stay under 250 lines; split earlier when a second responsibility appears.

## Stack Decision

- Frontend: React + TypeScript + Vite stays. The app is interactive and client-heavy, so this remains a good fit.
- Backend: Node + Express + TypeScript for now. It is simple enough for the current scope and easy to migrate later.
- Database: Neon Postgres.
- ORM: Drizzle ORM with `@neondatabase/serverless`, because it gives typed schema, migrations, and lightweight SQL access.
- Validation: Zod at API boundaries.

## Architecture Rules

- `src/` is frontend only.
- `server/` is backend only.
- `server/db/schema.ts` owns database tables and relations.
- Each backend feature gets its own folder under `server/features/<feature>/`.
- Components should orchestrate UI, not own persistence or domain rules.
- Domain logic such as team balancing, match selection, scoring, and stats aggregation should live outside React components.
- Production deploy runs the compiled Express server, which serves both `/api/*` and the static frontend from `dist/`.
- Do not depend on `tsx` for production runtime.

## Mobile UX Rules

- Design first for phones.
- Keep one primary task per screen.
- Prefer short screen flows over dense dashboards.
- Touch targets should be large enough for fast use during a match.
- The match area is split into setup, live scoring, history, and stats; do not merge them back into one dense screen.

## Product Roadmap

1. Player database
   - Store players in Neon.
   - Preserve JSON export/import as a migration and backup path.
   - Later: add aliases for duplicate names and name normalization conflicts.

2. Draw/session
   - Persist each draw event.
   - On app load, fetch the latest draw for the user's local day and resume it.
   - Persist generated teams.
   - Allow editing teams after draw: move player, swap players, rename team, mark goalkeeper.
   - Do not replace teams after a match exists for the draw; those teams are historical data for stats.
   - Keep re-draw available without losing previous saved match results.

3. Match setup
   - The match screen must resume the current unfinished match for the selected draw.
   - Pick starting teams automatically or manually.
   - Configure win condition by time limit or goal limit.
   - Start, pause, resume, and finish a match.

4. Match scoring
   - Record goals by team.
   - Optionally assign a scorer.
   - Maintain final score.
   - Allow correcting/removing goal events before finalizing.

5. Stats
   - Daily stats: wins, goals, matches played, team performance.
   - Monthly stats: player goals, appearances, win rate, balance quality.
   - Build stats from persisted match/goals data, not from temporary UI state.

## Implementation Order

1. Finish Neon schema and migrations.
2. Convert the backend to TypeScript modules.
3. Add API routes for draw events and saved teams.
4. Refactor frontend flow into feature folders.
5. Add team editor after sorting.
6. Add match setup and timer/goal-limit match screen.
7. Add scoring and match finalization.
8. Add stats views.

## Definition of Done

- `npm run build` passes.
- `npm run lint` passes.
- New API endpoints have schema validation.
- No new feature is implemented only in component state if it must appear in stats later.
- README reflects how to configure and run the app.
