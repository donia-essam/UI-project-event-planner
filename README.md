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

## Bonus Features Implemented

| Track | Feature | Files | How to test |
|---|---|---|---|
| 3 | Keyboard shortcuts | `src/hooks/useKeyboardShortcuts.js`, `src/App.jsx` | Click an empty area, press `?` for the list. Press `g` then `d` to open the Dashboard. On `/events` press `/` to focus search. Typing in a field does not trigger shortcuts. |
| 3 | Theme Context | `src/context/ThemeContext.jsx`, `src/main.jsx`, `src/pages/Profile.jsx` | Log in, open `/profile`, choose Dark, then refresh any page. The theme stays. |
| 3 | Multi-step wizard | `src/pages/EventForm.jsx` | Log in, open `/events/new`. Click Next with empty fields to see validation. Complete the 3 steps and add the event. |
| 3 | Optimistic CRUD with rollback | `src/context/EventsContext.jsx`, `src/components/ui/ActionToast.jsx` | Add, edit or delete an event and the UI updates at once. In DevTools, delete the `ep_events` localStorage key, then delete an event: it reappears with an error message. |

Demo login: `demo@eventpulse.com` / `demo1234`