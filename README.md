## Bonus Features Implemented

| Track | Implementation | How to review |
| --- | --- | --- |
| 1 · Performance and code splitting | `src/App.jsx`, `src/components/events/EventCard.jsx`, `src/pages/Explore.jsx` | Run `npm install` and `npm run build`. Inspect the separate page chunks and compare the measurements in `docs/bonus_performance.pdf`. Open Explore and change filters to review the memoized cards. |

## Phase 4 event data

`src/services/eventsService.js` provides asynchronous local mock operations for listing, creating, editing and deleting events. The first load reads `public/data/events.json`. Changes persist in browser local storage. `src/context/EventsContext.jsx` shares the data across pages. The service simulates latency and can report storage or loading errors.

Run `npm install` and `npm run dev` to start the app. There is no separate mock server to start.

## Design

Figma file: <https://www.figma.com/design/WvXUqHl6V1U1b7VDSt24Bz/EventPulse---SW302--phase-2?node-id=18-11&t=A5g0sKOJMQgwV0tt-1>
Exported mockups: see the /design folder
