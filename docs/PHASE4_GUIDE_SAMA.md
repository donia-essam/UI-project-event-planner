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
