# EventPulse

EventPulse helps people find local events around Cairo, Giza and Alexandria, save the ones they like, and plan their day. It is a React single-page app built by a four-person team for SW 302 (Phase 4).

## Bonus Features Implemented

| Track | Owner | Implementation | How to review |
| --- | --- | --- | --- |
| 1 · Performance and code splitting | Donia | `src/App.jsx` (lazy-loaded routes), `src/components/events/EventCard.jsx` (memoized card), `src/pages/Explore.jsx` (memoized filtering and sorting), `docs/bonus_performance.pdf`, `docs/lighthouse-before.png`, `docs/lighthouse-after.png` | Run `npm run build` and look for one JavaScript file per page in `dist/assets/`. Compare the before/after measurements in `docs/bonus_performance.pdf`. |
| 2 · Custom hooks and URL state | Nour | `src/hooks/useUrlFilters.js` and `src/hooks/useRequireLogin.js` (both documented with JSDoc), used in `src/pages/Explore.jsx`, `src/pages/Home.jsx` and `src/pages/EventDetail.jsx` | Open `/events?category=music`, change a filter and watch the address bar update. Refresh and the filters stay. Full steps: [Nour's manual tests](#manual-tests-nour), tests 2–4. |
| 3 · Rich interactive UX | Sara | Multi-step event form wizard (`src/pages/EventForm.jsx`), optimistic create/edit/delete with rollback (`src/context/EventsContext.jsx`, error toast in `src/components/ui/ActionToast.jsx`), Theme Context (`src/context/ThemeContext.jsx`), keyboard shortcuts (`src/hooks/useKeyboardShortcuts.js`, help dialog in `src/App.jsx`) | Log in and open `/events/new`: the form has 3 steps (Basics, When & where, Price & review). Press `?` anywhere (outside a text field) to see the shortcuts. Switch Light/Dark on `/profile`. |
| 4 · Testing and CI/CD | Sama | `tests/` (10 files, 50 tests), `vitest.config.js`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `deployment/verify-deployment.mjs`, `docs/bonus_testing.pdf`, `docs/evidence/` | Run `npm test` (see the note under [Getting started](#getting-started) if you use Node 25 or newer). Open the repository's **Actions** tab for the CI and Deploy runs. |

## Getting started

You need [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (CI uses Node 22).

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the app at http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server. There is no separate backend or mock server to start. |
| `npm run build` | Builds the production site into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm test` | Runs the automated tests once. |
| `npm run test:coverage` | Runs the tests and prints a coverage report. |
| `npm run lint` | Checks the code with oxlint. |

**Demo account:** `demo@eventpulse.com` / `demo1234`. You can also register a new account; accounts are stored in your browser.

**Windows PowerShell:** if `npm` is blocked with "running scripts is disabled", use `npm.cmd` instead (for example `npm.cmd run dev`).

**Node 25 or newer:** Node's built-in `localStorage` hides the browser one the tests expect, so every test fails in setup. Turn it off for the test run:

```powershell
# PowerShell
$env:NODE_OPTIONS="--no-experimental-webstorage"; npm.cmd test
```

```bash
# macOS / Linux / Git Bash
NODE_OPTIONS=--no-experimental-webstorage npm test
```

## How the app works

- **Pages and routing:** React Router. Every page shares one layout (navbar, footer, skip link). Pages are lazy-loaded. Private pages (Dashboard, Itinerary, Profile, add/edit event) are wrapped in `ProtectedRoute` and send guests to `/login`.
- **Event data (mock REST API):** `src/services/eventsService.js` acts like a REST API (`GET`, `POST`, `PUT`, `DELETE` on `/events`) with a short simulated delay. The first load reads `public/data/events.json`. After that, changes are kept in the browser's `localStorage`.
- **Shared state:** `src/context/EventsContext.jsx` gives every page the events plus the user's saved, attending, itinerary and purchase lists, along with `loading`, `error` and `retryEvents`. `src/context/AuthContext.jsx` holds the logged-in user, and `src/context/ThemeContext.jsx` holds the light/dark theme.
- **Loading and errors:** every data page uses the shared `src/components/ui/StatusMessage.jsx`. It shows a loading message, or an error box with a **Try again** button.

### Project structure

```text
src/
  pages/              one file per route (Home, Explore, EventDetail, EventForm, Dashboard, ...)
  components/
    layout/           Layout, Navbar, Footer
    events/           EventCard, EventPoster, FilterSidebar, Badge, EmptyState
    charts/           LineChart, DonutChart, BarChart (hand-written SVG)
    ui/               Button, TextField, SelectField, Modal, StatusMessage, StatCard, ActionToast
  context/            AuthContext, EventsContext, ThemeContext
  hooks/              custom hooks (useUrlFilters, useRequireLogin, useLocalStorage, ...)
  services/           eventsService.js (mock REST API)
  utils/              formatting, validation and dashboard calculations
public/data/          events.json (seed data)
tests/                automated tests (Vitest + Testing Library)
deployment/           deployment helpers and the live-site check
docs/                 bonus reports and evidence
phase2-static/        the original Phase 2 HTML site, kept for reference
design/               exported Figma mockups
```

## Team and Phase 4 ownership

Each member built, tested and documented their own part. Everyone should be able to explain the whole app.

| Member | Area | Main files |
| --- | --- | --- |
| Nour | Data reads and event details: Home, Event Detail, shared status UI, retry, itinerary actions, URL search filters | `src/pages/Home.jsx`, `src/pages/EventDetail.jsx`, `src/hooks/useUrlFilters.js`, `src/hooks/useRequireLogin.js` |
| Donia | Mock API and event management: event service, shared CRUD, Explore listing, Itinerary | `src/services/eventsService.js`, `src/pages/Explore.jsx`, `src/pages/Itinerary.jsx`, `src/components/events/` |
| Sara | Authentication and forms: Login, Register, protected routes, validated create/edit form, optimistic updates | `src/context/AuthContext.jsx`, `src/components/ProtectedRoute.jsx`, `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/pages/EventForm.jsx`, `src/utils/validators.js` |
| Sama | Dashboard and delivery: Dashboard, Profile, shared state, charts, tests, CI and deployment | `src/pages/Dashboard.jsx`, `src/pages/Profile.jsx`, `src/components/charts/`, `src/hooks/useDashboardStats.js`, `tests/`, `.github/workflows/` |

### Nour: data reads and event details

| File | What it does |
| --- | --- |
| `src/pages/Home.jsx` | Reads events from `EventsContext`, shows upcoming ones, and sends the hero search to Explore as URL filters. |
| `src/pages/EventDetail.jsx` | Reads `:id` from the URL and shows a loading, error or 404 state when needed. Has Save to itinerary, Mark as attending and ticket tier actions. |
| `src/hooks/useUrlFilters.js` | Custom hook that keeps filters in the URL with `useSearchParams`. Explore uses it, so filters survive refresh, Back and shared links. |
| `src/hooks/useRequireLogin.js` | Custom hook that sends guests to `/login` with `state.from`, so they come back to the same page after logging in. |

<a id="manual-tests-nour"></a>

#### Manual tests (Nour)

1. **Loading and data:** open `/`. A loading message appears briefly, then "This week's pick" and the shortlist show upcoming events. Click one: its detail page opens.
2. **URL search from Home:** type `rooftop` in the hero search and press Search. Explore opens at `/events?q=rooftop&city=Cairo` with the search box filled in.
3. **Live URL filters on Explore:** open `/events?category=music`. Only music events show. Tick another category or type in the search box: the address bar changes as you go. Refresh the page and the same filters stay. **Clear filters** resets the URL to `/events`.
4. **Login redirect:** while logged out, open an event and click **Save to itinerary**. You go to `/login`. Log in and you come back to the same event.
5. **Itinerary actions:** click **Save to itinerary**. It changes to "Saved to itinerary" and an "Open your itinerary" link appears. The event is listed on `/itinerary`. Click again to remove it. **Mark as attending** toggles to "Attending".
6. **Ticket tier:** on a paid event, choose "Ticket for two". The total doubles.
7. **Not found:** open `/events/nope`. The 404 page shows.
8. **Error and retry:** in the browser console run `localStorage.setItem('ep_events', '{}')` and reload. The error box shows "Stored events could not be read." with a **Try again** button. Run `localStorage.removeItem('ep_events')`, then click **Try again**: the events load again.

### Donia: mock API and event management

- `src/services/eventsService.js` is a mock REST API over `localStorage` with simulated latency and error responses (404, 409, 405).
- Explore lists events with search, filters, sorting, grid/list views and pagination. Logged-in creators can edit or delete their own events.
- The Itinerary groups saved events by day, lets you reorder or remove them, and exports the plan as a calendar file (`.ics`).
- Performance bonus (Track 1): lazy-loaded routes and memoized cards and filtering. Evidence is in `docs/bonus_performance.pdf`.

### Sara: authentication and forms

- Register and Login validate every field and show errors next to it. The session is kept in `localStorage`.
- `ProtectedRoute` sends guests to `/login` and brings them back afterwards.
- The event form adds or edits an event in 3 validated steps.
- Create, edit and delete update the screen immediately. If the save fails, the change is rolled back and an error toast explains why.
- Interactive UX bonus (Track 3): the wizard, optimistic updates with rollback, Theme Context and keyboard shortcuts (`/` search, `n` new event, `g` then `h`/`e`/`d`/`i`/`p` to change page, `?` help).

### Sama: dashboard and delivery

- The Dashboard shows stats and three accessible SVG charts (line, donut, bar), computed by the `useDashboardStats` hook.
- The Profile page has a validated form and the Light/Dark theme setting.
- Testing and CI/CD bonus (Track 4): 50 tests in 10 files. CI runs lint, tests and build on every push. Pushes to `main` deploy to GitHub Pages and run a live-site check. Details are in `docs/PHASE4_GUIDE_SAMA.md` and `docs/bonus_testing.pdf`.

## Deployment

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. It then runs `deployment/verify-deployment.mjs` against the live address. That script checks the home page, the seed data, the favicon and a deep link (`/dashboard`).

- Expected live URL: <https://donia-essam.github.io/UI-project-event-planner/>
- For the first deployment, the repository owner sets **Settings → Pages → Source** to **GitHub Actions**. After the Deploy workflow passes, the URL above should load the app.

## Design

- Figma file: <https://www.figma.com/design/WvXUqHl6V1U1b7VDSt24Bz/EventPulse---SW302--phase-2?node-id=18-11&t=A5g0sKOJMQgwV0tt-1>
- Exported mockups: `design/`
- The original Phase 2 static site is kept in `phase2-static/` (also tagged `phase-2` in git).
