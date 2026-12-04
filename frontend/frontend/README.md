# Sambhav Frontend

Frontend client for Sambhav, built with React + Vite.

## Stack

- React 19
- React Router 7
- Axios
- Framer Motion
- Vite

## Setup

```bash
cd frontend/frontend
npm install
cp .env.example .env
```

Set environment value in `.env`:

```env
VITE_API_URL=https://sambhav-ai-u4pc.onrender.com
```

For deployed frontend builds, set:

```env
VITE_API_URL=https://sambhav-ai-u4pc.onrender.com
```

## Run Commands

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Route Groups

### Public Routes

- `/`
- `/login`
- `/signup`
- `/the-system`
- `/for-india`
- `/why-sambhav`
- `/privacy`
- `/terms`
- `/contact`

### Protected User Routes

- `/dashboard`
- `/plans`
- `/plans/confirm`
- `/policies`
- `/policies/:policyId`
- `/claims/new`
- `/receipt/:policyId`
- `/dbs-test`
- `/profile`

### Admin Routes

- `/admin`
- `/admin/policies`
- `/admin/claims`
- `/admin/users`

### Fallback

- `*` -> `NotFound`

## Auth and API Integration

- API base URL is read from `VITE_API_URL`.
- Axios interceptor attaches JWT from `localStorage` as bearer token.
- Protected routes are guarded client-side and redirect unauthenticated users to `/login`.
- Admin routes require `user.role === "admin"`.

## Integration Notes

- Backend must allow the frontend origin through `FRONTEND_URL` CORS setting.
- If signup/login shows network errors locally, verify:
  1. backend is running on expected port,
  2. `VITE_API_URL` is correct,
  3. frontend and backend env values match.
  4. backend health endpoint `GET /test` is reachable.

## Local Network Error Quick Fix

1. Start backend from `backend`: `npm run start`.
2. Check backend health: `http://localhost:5000/test`.
3. Start frontend from `frontend/frontend`: `npm run dev`.
4. If `.env` changed, restart both processes.

## Related Docs

- Project entrypoint: `../../README.md`
- Product/system spec: `../../docs/sambhav-spec.md`
- API contract: `../../docs/api.md`
- API quick list: `../../docs/api-list.md`
- Deployment runbook: `../../docs/deployment-runbook.md`
