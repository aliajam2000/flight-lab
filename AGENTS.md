# Flight Lab

Flight Lab is a browser-based aviation learning platform, not a certified trainer or operational planning tool. Keep the distinction visible in content and feedback. Read `README.md` and the relevant guide under `docs/` before changing behavior. Check the actual checkout: backend work may not be present on every branch.

## Project map

- `index.html`, `css/`, `js/app.js` and `assets/` form the static shell. Keep it usable without a build step, sign-in or API. Check script order before changing modules attached to `window.FlightLab`.
- `js/core/registry.js` drives Academy cards. Radial Hunter, Loadmaster, Climb Lab, AeroLab and AeroLingua launch externally. A folder under `games/` is not proof of native gameplay. Check `docs/GAME_INTEGRATION_GUIDE.md` and `docs/NATIVE_MIGRATION.md`.
- `js/core/` separates storage, missions, scoring, progress and achievements. Preserve `flightlab.state`, including export/import and recovery. A launch is activity, never evidence of mastery, XP, rank, completion or a score.
- When present, `backend/`, `compose.yaml` and `js/auth.js` provide local Django/PostgreSQL accounts. Browser progress is not account sync. Keep `.env` private. Never deploy the repository root as a static artifact.

## Delegation

Use the smallest relevant set of project subagents. Give each the lab, target learner, requested outcome, scope (proposal or implementation), and any files it owns. Keep a single editor per shared file. For example, `@education Review a beginner VOR radial lesson for misconceptions; do not edit files.`

| Agent | Responsibility | Expected handoff |
| --- | --- | --- |
| `@education` | Aviation accuracy and teaching | Objective, misconception, evidence of learning |
| `@game-mechanics` | Decisions, simulation and scoring | Rules, worked outcome, edge cases |
| `@level-design` | Scenarios and difficulty | Playable brief, solution and retry path |
| `@ui-ux` | Shell, instruments and accessibility | Interaction states and viewport checks |
| `@platform-integration` | Registry, launch and progress | Data contract and compatibility checks |
| `@backend` | Accounts, APIs and persistence | API behavior, migrations and tests |
| `@qa` | Independent verification | Reproduction steps, evidence and gaps |

For a new mission, agree on the learner decision before building the UI. Have mechanics define how to measure it, level design supply a scenario, and QA replay both a valid solution and a plausible mistake. Involve backend only if the feature actually needs a server. See [redesign brief](docs/REDESIGN.md).

## Verification

- Run `node tests/core.test.js` for core changes. For shell changes open `index.html` and run `node tests/browser-smoke.cjs` where supported (check the Windows Chrome path and Node WebSocket support).
- For account changes follow `docs/backend/README.md` when available. With Compose running use `docker compose exec web pytest` and `docker compose exec web ruff check .`. Check `tests/auth-browser-smoke.cjs` for local prerequisites before running it.
- Report changed behavior, checks actually run and any untested paths. Keep unrelated work, credentials and `.local-test/` artifacts out of commits.
