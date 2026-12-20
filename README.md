## Bonus Features Implemented

| Track | Implementation | How to review |
| --- | --- | --- |
| 1 · Performance and code splitting | `src/App.jsx`, `src/components/events/EventCard.jsx`, `src/pages/Explore.jsx` | Run `npm install` and `npm run build`. Inspect the separate page chunks and compare the measurements in `docs/bonus_performance.pdf`. Open Explore and change filters to review the memoized cards. |
| 2 · Custom hooks and URL state | `src/hooks/useUrlFilters.js`, `src/hooks/useRequireLogin.js` (both documented with JSDoc), used in `src/pages/Explore.jsx`, `src/pages/Home.jsx`, `src/pages/EventDetail.jsx` | See "Phase 4: data reads and event details (Nour)" below, tests 2–4. |

## Phase 4 event data

`src/services/eventsService.js` provides asynchronous local mock operations for listing, creating, editing and deleting events. The first load reads `public/data/events.json`. Changes persist in browser local storage. `src/context/EventsContext.jsx` shares the data across pages. The service simulates latency and can report storage or loading errors.

Run `npm install` and `npm run dev` to start the app. There is no separate mock server to start.

## Phase 4: data reads and event details (Nour)

| File | What it does |
| --- | --- |
| `src/pages/Home.jsx` | Reads events from `EventsContext` (loaded through `src/services/eventsService.js`), shows upcoming ones, and sends the hero search to Explore as URL filters. |
| `src/pages/EventDetail.jsx` | Reads `:id` from the URL, shows loading, error or 404 states, and has Save to itinerary, Mark as attending and ticket tier actions. |
| `src/components/ui/StatusMessage.jsx` | Shared loading and error box (Sama's component). The error box has a **Try again** button that calls `retryEvents`. Home, Event Detail, Explore, Itinerary, Dashboard and Profile all use it. |
| `src/hooks/useUrlFilters.js` | Custom hook: keeps filters in the URL with `useSearchParams`. Explore uses it, so filters survive refresh, Back and shared links. |
| `src/hooks/useRequireLogin.js` | Custom hook: sends guests to `/login` with `state.from`, so they come back to the same page after logging in. |

### Manual tests

Start the app with `npm run dev`. The demo account is `demo@eventpulse.com` / `demo1234`.

1. **Loading and data:** open `/`. A loading message appears briefly, then "This week's pick" and the shortlist show upcoming events. Click one: its detail page opens.
2. **URL search from Home:** type `rooftop` in the hero search and press Search. Explore opens at `/events?q=rooftop&city=Cairo` with the search box filled in.
3. **Live URL filters on Explore:** open `/events?category=music`. Only music events show. Tick another category or type in the search box: the address bar changes as you go. Refresh the page and the same filters stay. **Clear filters** resets the URL to `/events`.
4. **Login redirect:** while logged out, open an event and click **Save to itinerary**. You go to `/login`. Log in and you come back to the same event.
5. **Itinerary actions:** click **Save to itinerary**. It changes to "Saved to itinerary" and an "Open your itinerary" link appears. The event is listed on `/itinerary`. Click again to remove it. **Mark as attending** toggles to "Attending".
6. **Ticket tier:** on a paid event, choose "Ticket for two". The total doubles.
7. **Not found:** open `/events/nope`. The 404 page shows.
8. **Error and retry:** in the browser console run `localStorage.setItem('ep_events', '{}')` and reload. The error box shows "Stored events could not be read." with a **Try again** button. Run `localStorage.removeItem('ep_events')`, then click **Try again**: the events load again.

## Design

Figma file: <https://www.figma.com/design/WvXUqHl6V1U1b7VDSt24Bz/EventPulse---SW302--phase-2?node-id=18-11&t=A5g0sKOJMQgwV0tt-1>
Exported mockups: see the /design folder
