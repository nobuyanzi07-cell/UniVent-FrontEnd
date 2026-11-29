# UniVent

Campus events, together. A React app where students at Nairobi universities discover events and
clubs, save the ones they like, and organisers publish and manage their own.

- **Live app:** https://uni-vent-front-end.vercel.app/
- **API:** https://univent-api.onrender.com · **Backend repo:** https://github.com/nobuyanzi07-cell/UniVent-BackEnd

> The API runs on a free Render plan that sleeps when idle, so the first load can take about 30 seconds.

## Features

- **Browse** events with search, category, free-only and date/name sorting.
- **Event details** with date, venue, price and a map link.
- **Clubs**: browse by university, club pages with their events.
- **Accounts**: sign up, log in, log out. The session survives a page refresh.
- **Protected pages**: creating or editing events and clubs and the Saved page need a login; visitors are sent to log in and then returned to the page they wanted.
- **Create, edit and delete** events and clubs. Edit and Delete buttons show only to the owner.
- **Saved events** stored per user on the server, so they follow you across devices.
- Loading, empty and error states on every page; server validation errors appear next to the field.

## Tech

React 19 · Vite · React Router · Vitest + Testing Library · plain CSS.
State: React context (`AuthContext`, `SavedEventsContext`) and small data hooks.
The API layer (`src/services/`) maps API fields to the shape the components use and attaches the JWT.

## Run it locally

Requires Node 20+. Start the [backend](https://github.com/nobuyanzi07-cell/UniVent-BackEnd) first (port 5000).

```bash
git clone https://github.com/nobuyanzi07-cell/UniVent-FrontEnd.git
cd UniVent-FrontEnd
npm install
npm run dev        # http://localhost:5173, /api is proxied to localhost:5000
```

Without a backend, `VITE_USE_MOCK=true npm run dev` shows built-in sample events (browsing only; accounts need the API).

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API origin in production, e.g. `https://univent-api.onrender.com` (no trailing slash). Leave empty locally. |
| `VITE_USE_MOCK` | `true` uses sample data instead of the API |

Both are read at build time, so redeploy after changing them.

## Tests and build

```bash
npx vitest run
npm run build
```

## Project layout

src/
Pages/ Browse, EventDetails, Clubs, ClubDetails, CreateEvent (create + edit), ClubForm, SavedEvents, Auth
Components/ NavBar, EventCard, ClubCard, LoginForm, SignupForm, ProtectedRoute, ...
context/ AuthContext, SavedEventsContext
hooks/ useEvents, useEvent, useClubs, useClub, ...
services/ apiClient (fetch + token), eventsApi, clubsApi, authApi, savedApi, permissions
routing/ AppRoutes


## Deploy

Vercel, importing this repo (Vite preset). Add `VITE_API_URL` and `VITE_USE_MOCK=false`, then deploy.
The API's `FRONTEND_URLS` must include the Vercel URL, or the browser blocks the requests.
EOF