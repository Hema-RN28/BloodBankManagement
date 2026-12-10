# Blood Bank Management System

An existing React + Vite frontend and Express REST API for donor profiles, blood inventory, blood requests, and role-based authentication. The backend stores data in MongoDB through Mongoose.

## Project structure

- `frontend/` — React, Vite, React Router, Axios; Vercel root directory.
- `backend/` — Express, Mongoose, bcryptjs, JWT; Render root directory.

The previous backend stored records in the local `backend/bloodbank.sqlite` file. This MongoDB deployment does not automatically migrate those rows; the Atlas database starts empty until users register and inventory is entered (or existing data is migrated separately). The local SQLite file is left in place and ignored by Git.

## Run locally

1. In `backend/`, copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB URI and `JWT_SECRET` to a long random value. Set `CLIENT_URL=http://localhost:5173`.
2. Run `npm ci` and `npm start` from `backend/` (or `npm run dev`). The API listens on port 5000 by default.
3. In `frontend/`, copy `.env.example` to `.env`, run `npm ci`, and run `npm run dev`. Vite proxies `/api` to the local backend.

## API routes

- Authentication: `POST /api/auth/register`, `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
- Donors: `POST /api/donors`, `GET /api/donors`, `GET|PUT /api/donors/me`, `GET|PUT|DELETE /api/donors/:id`
- Inventory: `GET|POST /api/inventory`, `GET|PUT|DELETE /api/inventory/:id`
- Blood requests: `GET|POST /api/requests`, `GET|PUT|DELETE /api/requests/:id`
- Health: `GET /api/health` (reports HTTP 503 when MongoDB is disconnected)

Private routes use `Authorization: Bearer <JWT>`. Inventory read is public; donor and inventory administration is restricted by role. Passwords are hashed with bcryptjs.

## Deploy

### MongoDB Atlas

Create a cluster and a database user with read/write access to the application database. In Network Access, allow the Render service to connect. Render's outbound IPs can vary by plan; use the platform's supported static outbound IP option when available, or a broad allow-list only for a classroom demo. Copy the Atlas driver connection string and replace its username, password, and database name locally before saving it as `MONGO_URI` in Render. URL-encode reserved characters in the database password.

### Render backend

- Root directory: `backend`
- Build command: `npm ci` (or `npm install`)
- Start command: `npm start`
- Health check path: `/api/health`
- Environment: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL=https://<your-vercel-domain>`; Render supplies `PORT` automatically. Optional `JWT_EXPIRES_IN` defaults to `7d`.
- Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` only if creating an admin with `npm run seed:admin` in the Render shell. The seed command must be run after deployment and only once per admin account.

### Vercel frontend

- Root directory: `frontend`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`
- `frontend/vercel.json` rewrites client routes to `index.html`.

Set Vercel's production domain as Render's `CLIENT_URL`, and set the Render API URL in Vercel before building. Redeploy the frontend after changing its environment variable.

## Environment variables

| Variable | Where | Value |
| --- | --- | --- |
| `PORT` | Render backend | Provided automatically by Render; optional locally (`5000`) |
| `MONGO_URI` | Render backend | MongoDB Atlas driver URI |
| `JWT_SECRET` | Render backend | Private random secret; do not commit |
| `NODE_ENV` | Render backend | `production` |
| `CLIENT_URL` | Render backend | Exact deployed Vercel origin, no path |
| `JWT_EXPIRES_IN` | Optional backend | Token lifetime, defaults to `7d` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional backend seed | Admin account values, entered privately only if seeding |
| `VITE_API_URL` | Vercel frontend | Render API URL ending in `/api` |

Use `.env.example` as a key-only template. Never commit `.env` files or real credentials.

## Build verification

Run `npm ci && npm run build` from `frontend/` to verify the production bundle. Run `npm ci` from `backend/` to verify the locked backend dependencies.
