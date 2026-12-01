# VárzeaScore Planning Guide

## Current Direction

- v2 is the integration branch. Work on feature branches off `v2` and merge back into it by PR.
- `main` still holds what is in production. Do not merge `v2` into `main` until build, lint, and the core manual flow pass.
- Prefer small modules over large files. A file should usually stay under 250 lines; split earlier when a second responsibility appears.
  - Known debt: `src/hooks/useDrawFlow.ts` and `src/hooks/useMatchController.ts` are both well past that line.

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
- `events` is the root entity: a pelada or a tournament with its own date and its own lifecycle. A draw belongs to an event (`draw_events.event_id`, nullable for the legacy ones that predate it), and signups hang off it too. `signup_windows` is dead -- same rows, same ids, kept only until Stage 3 renames `signups.signup_window_id`.
- Event status transitions go through `canTransition` in `eventLifecycle.pure.ts`, never a bare UPDATE. `finished` and `cancelled` are terminal, and cancelling never touches the matches an event already produced.
- There is no time window deciding what the app opens. `pickActiveEvent` decides, by a rule that is total and stable, because two events can legitimately be live at once.
- Each backend feature gets its own folder under `server/features/<feature>/`.
- Components should orchestrate UI, not own persistence or domain rules.
- Domain logic such as team balancing, match selection, scoring, and stats aggregation should live outside React components.
- Production deploy runs the compiled Express server, which serves both `/api/*` and the static frontend from `dist/`.
- Do not depend on `tsx` for production runtime.
- On Vercel the whole API is one function: `api/index.ts`, reached by the `/api/(.*)` rewrite in `vercel.json`. Do not add a file per route — catch-alls only match a single path segment here, which 404s nested routes before Express sees them, and the Hobby plan caps the project at 12 functions.
- Authentication is a session cookie signed with `JWT_SECRET`. Every environment needs `DATABASE_URL` and `JWT_SECRET`, because `server/db/client.ts` requires the database URL at module import — a missing one takes down every route, `/api/health` included.
- A club crest is a WebP data URI in a `text` column, capped at 64 KB and resized to 256px by the browser before upload. No object storage: the deploy is a serverless function with no disk, and a blob service would be new infrastructure for one small image. SVG is refused -- it is an executable document and a crest is a drawing.
- Tournament state lives in the database, not the browser. `tournaments` holds the choice (teams, legs, final stage, durations); the bracket itself is not stored, because `buildTournamentFixtures` derives it deterministically from those. `tournament_fixtures` links a fixture id to the match that played it, which is why those ids must stay stable.
- `club_players` is the club's standing squad; `team_players` is who actually played in one draw. Editing a squad never touches a result, which is why they are separate tables.
- A signup's `user_id` is nullable: the admin can add someone from the WhatsApp list who has no account, and `guest_name` carries the name. Guests go through the same capacity and waiting-list rules as anyone else -- a list with two sets of rules by origin would be worse than no list.
- `clubs` persists across events; `teams` is one draw's line-up and dies with it. `teams.club_id` is `on delete set null`, so deleting a club never takes a match result with it.
- Saving a draw upserts `players.name` and `players.stars` from the request payload. Anything that posts a draw owns those values, so never send a partial or stale player there.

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

Done and merged into `v2`:

1. ~~Finish Neon schema and migrations.~~
2. ~~Convert the backend to TypeScript modules.~~
3. ~~Add API routes for draw events and saved teams.~~
4. ~~Refactor frontend flow into feature folders.~~
5. ~~Add team editor after sorting.~~
6. ~~Add match setup and timer/goal-limit match screen.~~
7. ~~Add scoring and match finalization.~~
8. ~~Add stats views.~~
9. ~~Accounts, roles and session cookie; claim-your-profile for preexisting players.~~
10. ~~Player self-signup with line/goalkeeper capacity and waiting list.~~
11. ~~Player app: list, profile with history, roster.~~
12. ~~Public results pages under `/resultados`.~~

## Remaining Before `v2` Reaches Production

- Set `JWT_SECRET` in every Vercel environment; it does not exist in any of them yet.
- Migrate the production Neon **before** the new code is live, in this order. `db:push` alone is not enough and loses data: it only derives DDL from `schema.ts`, so it would create `events` empty and then offer to drop `signup_windows`, and `0009` is the migration that copies the rows across.

  ```
  export DATABASE_URL="<producao>"            # vence o .env: dotenv não sobrescreve
  npx tsx scripts/run-sql.ts drizzle/0009_events.sql
  npx tsx scripts/run-sql.ts drizzle/0010_clubs.sql
  npx tsx scripts/run-sql.ts drizzle/0011_tournaments.sql
  npx tsx scripts/run-sql.ts drizzle/0012_club_players.sql
  npx tsx scripts/run-sql.ts drizzle/0013_guest_signups.sql
  npx tsx scripts/run-sql.ts drizzle/0014_teams_unique_order.sql
  npm run db:push                             # só para acertar sobras de formato
  ```

  Take a Neon branch of production first; it is the rollback. `run-sql.ts` prints row counts before and after and aborts if any tracked table shrinks.
- The order of `0014` and the deploy is not interchangeable. `updateTeamsForDraw` issues `ON CONFLICT (draw_event_id, sort_order)`, which Postgres rejects with `42P10` when the constraint is missing — so code live before the migration turns every team save into a 500. And `db:push` run before `0014` fails on the duplicate rows the migration exists to clear.
- Register the organizer account immediately after the deploy — the first signup becomes admin.
- Merge `v2` into `main` and delete the stale feature branches.

## Known Issues

- `calculateTournamentStandings` breaks ties by head-to-head only for a group of exactly two teams (`src/utils/tournament.ts:102`). Three teams level on points, goal difference and goals scored all share the same position even when they played each other. Pinned by a test so the behaviour is deliberate, not a surprise; revisit when Stage 6 generalises the format.

## Verification

- `.github/workflows/verificar.yml` runs build, lint and test on every push to `main`/`v2` and on every PR. The Definition of Done below is what it checks, so a red PR is a PR that misses the bar — it is not a separate opinion about the code.
- The augmentation of `request.user` lives in `server/types/express.ts`, a module imported by `app.ts`, not in a `.d.ts`. A `.d.ts` only compiles when the tsconfig in use includes it, and Vercel type-checks `api/` with the root `tsconfig.json` (`"files": []`), which never did — it logged 11 `TS2339` errors per build. Keep it a module, keep the import in `app.ts`, and any config that reaches the server gets the type.

## Definition of Done

- `npm run build` passes.
- `npm run lint` passes.
- `npm test` passes.
- New API endpoints have schema validation.
- No new feature is implemented only in component state if it must appear in stats later.
- README reflects how to configure and run the app.
