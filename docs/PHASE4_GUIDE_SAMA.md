# Phase 4 guide: Sama (Dashboard and delivery)

## 1. What I built (for the report and the demo)

| Area | Files |
| --- | --- |
| Dashboard with 3 charts (line, donut, bar), stats, loading and error with retry | `src/pages/Dashboard.jsx`, `src/components/charts/*`, `src/hooks/useDashboardStats.js`, `src/utils/dashboardStats.js` |
| Profile: validation, save to shared state, theme | `src/pages/Profile.jsx` |
| Shared state | `src/context/EventsContext.jsx` (events, saved, attending, purchases, profile, loading, error, retry) |
| Shared loading/error UI | `src/components/ui/StatusMessage.jsx` (Nour/others can drop it into any page) |
| Tests (Track 4) | `tests/` (10 files, 50 tests), `vitest.config.js` |
| CI/CD (Track 4) | `.github/workflows/ci.yml`, `deploy.yml`, `deployment/verify-deployment.mjs` |
| Evidence | `docs/bonus_testing.pdf`, `docs/evidence/` |

## 2. Report section (about 1 page, adapt into the 5-7 page team report)

**Dashboard and shared state.** The Dashboard reads everything from `EventsContext`, the single source of truth shared with Explore, Event Detail and Itinerary. The `useDashboardStats` hook derives totals, monthly attendance, monthly spending and category slices with `useMemo`, so charts recompute only when shared state changes. The calculations are pure functions in `utils/dashboardStats.js`, which made them easy to unit-test. Charts are hand-written accessible SVG (role="img", title and description), with no chart library, which keeps the bundle small.

**Loading and error handling.** `StatusMessage` renders a polite loading status or an error alert with a Try again button wired to `retryEvents`. The Dashboard and Profile use it, and the empty states (no saved events, nothing booked) guide the user to Explore.

**Testing.** 50 automated tests in 10 files cover utilities, the mock REST service (CRUD and errors), shared state, the hook, and the Dashboard and Profile pages. Coverage of the code I own is above 97% for statements.

**CI/CD and hosting.** Every push runs lint, tests and build in GitHub Actions. Pushes to `main` publish to GitHub Pages with the correct base path and an SPA fallback, then `verify-deployment.mjs` checks the live site and fails the workflow if it is broken.

**Challenges.** Tests outside the app folder could not find packages (fixed with npm workspaces); GitHub Pages serves from a sub-path (fixed with `VITE_BASE`, `BASE_URL` for the data fetch and the router basename); date-dependent tests needed a fixed clock.

## 3. Demo script (about 1.5 minutes of the 5-8 minute video)

1. Log in as demo@eventpulse.com. Open Explore, save two events, attend one paid event.
2. Open Dashboard: stats and the three charts update from shared state. Hover a point for the tooltip.
3. Profile: clear the name, save (validation message), fix, save, switch to Dark.
4. Terminal: `npm test` (50 passing), then `npm run test:coverage`.
5. GitHub: Actions tab (green CI and Deploy), then the live URL, refresh on /dashboard, and the verify job log.

## 4. Questions every member should be able to answer

* Where does shared state live and who reads it? (`EventsContext`, all pages through `useEvents`.)
* How does CRUD work without a server? (`eventsService.js` mock REST over localStorage with simulated latency.)
* What does CI do on a pull request? (lint, tests, build; merge only when green.)
* Why `VITE_BASE`? (GitHub Pages serves the site under `/<repo>/`.)
