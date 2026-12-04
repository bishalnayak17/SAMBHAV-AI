# Sambhav Deployment Runbook

This runbook is for a deployed frontend + backend setup where backend runs on Render free tier and frontend is hosted separately.

## 1. Local Startup Baseline

Backend:

```bash
cd backend
npm install
cp .env.example .env
npm run start
```

Frontend:

```bash
cd frontend/frontend
npm install
cp .env.example .env
npm run dev
```

Health probe (local):

```bash
curl http://localhost:5000/test
```

Health probe (production):

```bash
curl https://sambhav-ai-u4pc.onrender.com/test
```

## 2. Local Network Error Triage

When frontend shows `Network Error`:

1. Confirm backend process is running.
2. Confirm `http://localhost:5000/test` returns `{"message":"Backend running"}` (local) or check `https://sambhav-ai-u4pc.onrender.com/test` (production).
3. Confirm `frontend/frontend/.env` has `VITE_API_URL=http://localhost:5000` (local) or `https://sambhav-ai-u4pc.onrender.com` (production).
4. Confirm `backend/.env` has `FRONTEND_URL=http://localhost:5173` (local) or `https://sambhav-ai-u4pc.onrender.com` (production).
5. Restart both backend and frontend after `.env` changes.

## 3. Deployed Environment Alignment

Frontend environment:

```env
VITE_API_URL=https://sambhav-ai-u4pc.onrender.com
```

Backend environment:

```env
FRONTEND_URL=https://sambhav-ai-u4pc.onrender.com
JWT_SECRET=<strong-secret>
PORT=5000
```

## 4. Keepalive Setup (Free Tier)

Goal: reduce cold starts for demo sessions.

Recommended monitor target:

- URL: `https://sambhav-ai-u4pc.onrender.com/test`
- Method: `GET`
- Interval: every 5 minutes
- Alert: email/webhook on non-200 response

Notes:

- Keepalive reduces idle cold starts but does not make free service truly always-on.
- Platform restarts/redeploys can still happen.

## 5. Persistence Reality with SQLite on Free Tier

- Runtime DB file used by the app: `backend/sambhav.db`.
- Free-tier service filesystem can reset after restart/redeploy; data durability is not guaranteed.
- Treat free deployment as demo environment unless persistent storage is attached on paid plan.

## 6. Post-Deploy Smoke Test

Run this after each deployment:

1. Open public home page.
2. Signup/login from frontend.
3. Create policy through plans and confirm flow.
4. Submit claim from user flow.
5. Open admin dashboard and admin claims.
6. Submit DBS test and verify dashboard score refresh.
7. Open receipt page by policy ID.
8. Verify `/privacy`, `/terms`, `/contact`, and invalid route fallback.

## 7. References

- Render free tier behavior: https://render.com/docs/free
- Render persistent disks: https://render.com/docs/disks
