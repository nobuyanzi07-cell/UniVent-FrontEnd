# UniVent

UniVent helps students across Nairobi's universities discover and attend campus events, while clubs can publish and manage them.

Phase 2 replaces the Ticketmaster API with our own Flask REST API and PostgreSQL database (in UniVent-BackEnd), with full CRUD on Clubs and Events. A club belongs to one university and has many events; an event's university must match its club's.

## Getting started

The Flask API lives in a separate repo: [UniVent-BackEnd](https://github.com/nobuyanzi07-cell/UniVent-BackEnd). Start it first (see its README); it runs on `http://localhost:5000`.

Then, in this repo:

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. Vite forwards every `/api/...` request to `http://localhost:5000`, so no CORS setup is needed locally. To work without the backend, set `VITE_USE_MOCK=true` in `.env`.

Other scripts:

```bash
npm run build    # production build in dist/
npm run preview  # serve the production build
npm run lint     # ESLint
npm test         # Vitest
```

## Environment variables

### Frontend (`.env` in this repo)

| Variable | Required | Example | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | Production only | `https://univent-api.onrender.com` | API origin. Leave empty locally; the Vite proxy handles `/api`. |
| `VITE_USE_MOCK` | No | `false` | `true` uses the built-in mock events and clubs instead of the API. |

### Backend (`.env` in UniVent-BackEnd)

| Variable | Required | Example | Description |
| --- | --- | --- | --- |
| `FLASK_ENV` | No | `development` | `development`, `testing` or `production`. |
| `SECRET_KEY` | Production | `change-me` | Flask secret key. |
| `DATABASE_URL` | Yes | `postgresql://postgres:password@localhost:5432/univent` | Database URL. `sqlite:///univent.db` works locally with no setup. |
| `FRONTEND_URLS` | Yes | `http://localhost:5173,https://univent.vercel.app` | Origins allowed by CORS, comma-separated. |
| `TICKETMASTER_API_KEY` | No | | Only for the optional `/api/featured` endpoint. |

Never commit `.env` files.

## Routes

| Path | Page | API calls |
| --- | --- | --- |
| `/` | Browse events | `GET /api/events` |
| `/events/:id` | Event details | `GET /api/events/:id`, `DELETE /api/events/:id` |
| `/clubs` | Clubs list | `GET /api/clubs` |
| `/clubs/:id` | Club details | `GET /api/clubs/:id`, `GET /api/events?club_id=` |
| `/clubs/new` | Create club | `GET /api/universities`, `POST /api/clubs` |
| `/clubs/:id/edit` | Edit club | `GET /api/clubs/:id`, `GET /api/universities`, `PATCH /api/clubs/:id` |
| `/create` | Create event | `GET /api/universities`, `GET /api/clubs?university=`, `POST /api/events` |
| `/saved` | Saved events | — |
| `/auth` | Log in | — |
| `/auth?mode=signup` | Sign up | — |

## API endpoints

Full request and response details are in the backend repo's `docs/API.md`.

| Method | Endpoint | Success | Errors |
| --- | --- | --- | --- |
| GET | `/api/health` | 200 | 503 |
| GET | `/api/universities` | 200 list | — |
| GET | `/api/clubs?university=` | 200 list | — |
| GET | `/api/clubs/<id>` | 200 club | 404 |
| POST | `/api/clubs` | 201 club | 400 |
| PATCH | `/api/clubs/<id>` | 200 club | 400, 404 |
| DELETE | `/api/clubs/<id>` | 204 | 404, 409 |
| GET | `/api/events?q=&university=&club_id=` | 200 list | — |
| GET | `/api/events/<id>` | 200 event | 404 |
| POST | `/api/events` | 201 event | 400 |
| PATCH | `/api/events/<id>` | 200 event | 400, 404 |
| DELETE | `/api/events/<id>` | 204 | 404 |

`?university=` takes a university name or id. Errors look like `{"error": {"status": 400, "message": "...", "fields": {"name": "Name is required."}}}`; the forms show each `fields` message next to its input.

## Project structure

```text
src/
  Components/       # Shared UI components
  Pages/            # Route pages (Browse, Clubs, CreateEvent, ClubForm, ...)
  context/          # Saved events provider
  hooks/            # Data hooks (events, clubs, universities)
  routing/          # React Router route definitions
  services/         # API client, events/clubs/universities API, mock data
  test/             # Test setup
  App.jsx           # Shared layout (NavBar, routes, footer)
  main.jsx          # React entry point
  styles.css        # Global styles

index.html          # Vite HTML entry
vite.config.js      # Vite config, /api dev proxy, test config
vercel.json         # SPA rewrites for deployment
```

## Deployment

The site is deployed on Vercel. Set `VITE_API_URL` in the Vercel project settings to the deployed API. `vercel.json` rewrites all routes to `index.html` so deep links like `/clubs/3/edit` work on refresh.
