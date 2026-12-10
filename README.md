# Blood Bank Management System

An existing React + Vite frontend and Express REST API for donor profiles, blood inventory, blood requests, and role-based authentication. The backend uses SQLite, bcryptjs, and JWT.

## Project structure

- `frontend/` — React, Vite, React Router, and Axios.
- `backend/` — Express API and SQLite database adapters.
- `vercel.json` — Vercel multi-service routing: `/api/*` goes to the backend and other paths go to the frontend.

## Run locally

1. In `backend/`, copy `.env.example` to `.env`. Set a private `JWT_SECRET`; `DB_PATH=./bloodbank.sqlite` is the default.
2. Run `npm ci` and `npm start` from `backend/`. The API listens on port 5000 by default.
3. In `frontend/`, copy `.env.example` to `.env`, run `npm ci`, and run `npm run dev`. Vite proxies `/api` to the local backend.

## API routes

- Authentication: `POST /api/auth/register`, `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
- Donors: `POST /api/donors`, `GET /api/donors`, `GET|PUT /api/donors/me`, `GET|PUT|DELETE /api/donors/:id`
- Inventory: `GET|POST /api/inventory`, `GET|PUT|DELETE /api/inventory/:id`
- Blood requests: `GET|POST /api/requests`, `GET|PUT|DELETE /api/requests/:id`
- Health: `GET /api/health`

Private routes use `Authorization: Bearer <JWT>`. Inventory read is public; donor and inventory administration is restricted by role. Passwords are hashed with bcryptjs.

## Vercel deployment

Set the Vercel project framework to **Services** and use the repository root, where `vercel.json` defines the backend and frontend services. The backend is public under `/api/*`; the frontend is public under other paths. Both use the same Vercel origin, so the frontend API base is `/api` and no service binding is needed.

Configure these environment variables in Vercel for Production (and Preview if needed):

- Backend: `JWT_SECRET` (private random value), `NODE_ENV=production`, `DB_PATH=/tmp/bloodbank.sqlite`.
- Backend admin bootstrap: `ADMIN_EMAIL` and `ADMIN_PASSWORD` (the backend creates or promotes this account on startup when both are set).
- Frontend: `VITE_API_URL=/api`.
- Optional backend: `CLIENT_URL` if allowing a separate frontend origin; omit it for same-origin service routing.

Vercel provides `PORT` for runtime functions where applicable. `backend/.env.example` is for local backend development. The ignored root `.env.vercel` file, when present, contains the values prepared for manual entry in Vercel; Vercel does not automatically import a repository `.env` file. Keep that file private.

### SQLite storage limitation

Vercel function filesystems are temporary and may be recreated between invocations. SQLite at `/tmp/bloodbank.sqlite` is suitable only for a short-lived demonstration: data may disappear and separate function instances may see different databases. It is not durable production storage. A persistent SQLite setup requires a persistent disk on a host such as Render; durable serverless storage requires a remote database service.

## Environment variables

| Variable | Service | Purpose |
| --- | --- | --- |
| `PORT` | Backend | Runtime port; Vercel/Render may provide it automatically, local default is 5000 |
| `DB_PATH` | Backend | SQLite file path; use `/tmp/bloodbank.sqlite` for a Vercel demo |
| `JWT_SECRET` | Backend | Private signing key; never commit or expose it |
| `NODE_ENV` | Backend | Set to `production` when deployed |
| `CLIENT_URL` | Backend, optional | Allowed cross-origin frontend origin(s), comma-separated |
| `JWT_EXPIRES_IN` | Backend, optional | Token lifetime, defaults to `7d` |
| `VITE_API_URL` | Frontend | `/api` for same-origin Vercel routing |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Backend, optional | Private values for `npm run seed:admin` |

Never commit `.env` files or real credentials. `.env.example` files contain templates only.
