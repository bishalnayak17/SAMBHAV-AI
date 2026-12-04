# Sambhav API Contract (Current Implementation)

This document reflects current backend code behavior.
Source of truth: `backend/app.js`, `backend/routes/*`, `backend/controllers/*`.

## 1. Base and Auth

- Base URL (local): `http://localhost:5000`
- Base URL (production): `https://sambhav-ai-u4pc.onrender.com`
- Protected endpoints require:
  - `Authorization: Bearer <jwt>`
- Admin endpoints additionally require:
  - `req.user.role === "admin"`

## 2. Response Shape Notes

Most endpoints use:

```json
{
  "success": true,
  "data": {}
}
```

Important exceptions:

- `GET /admin/metrics` returns a direct metrics object (no `success` wrapper).
- `GET /test` returns `{ "message": "Backend running" }`.
- `POST /auth/login` returns `{ success, token, user }` (token/user at root).

## 3. Health

### GET `/test`

- Auth: none
- Purpose: backend health check
- Success example:

```json
{
  "message": "Backend running"
}
```

## 4. Auth Endpoints

### POST `/auth/signup`

- Auth: none
- Request body:

```json
{
  "name": "Aarav Singh",
  "email": "aarav@example.com",
  "password": "StrongPass@123"
}
```

- Success:

```json
{
  "success": true,
  "message": "User created successfully"
}
```

- Common errors:
  - `400`: missing fields / email already registered
  - `500`: signup failed

### POST `/auth/login`

- Auth: none
- Request body:

```json
{
  "email": "aarav@example.com",
  "password": "StrongPass@123"
}
```

- Success:

```json
{
  "success": true,
  "token": "<jwt>",
  "user": {
    "id": 1,
    "name": "Aarav Singh",
    "role": "user"
  }
}
```

- Common errors:
  - `400`: invalid credentials / missing input
  - `500`: login failed

## 5. User Endpoints (Auth Required)

### GET `/user/summary`

- Success:

```json
{
  "success": true,
  "data": {
    "dbsScore": 78,
    "policyCount": 2,
    "claimCount": 1
  }
}
```

### GET `/user/policies`

- Success:

```json
{
  "success": true,
  "data": [
    {
      "id": 10,
      "user_id": 1,
      "plan_name": "basic",
      "start_date": "2026-02-24 10:00:00",
      "end_date": "2027-02-24",
      "status": "active"
    }
  ]
}
```

### GET `/user/claims`

- Success:

```json
{
  "success": true,
  "data": [
    {
      "id": 21,
      "policy_id": 10,
      "user_id": 1,
      "incident_type": "upi_fraud",
      "description": "Unauthorized UPI debit",
      "amount": 1800,
      "claim_category": "FIR_LIGHT",
      "status": "submitted",
      "created_at": "2026-02-24 11:30:00"
    }
  ]
}
```

## 6. Policy Endpoints

### POST `/policy/create` (Auth Required)

- Request body:

```json
{
  "planName": "basic",
  "endDate": "2027-02-24"
}
```

- Notes:
  - Allowed plans: `basic`, `advanced`
  - Backend creates policy and receipt

- Success:

```json
{
  "success": true,
  "data": {
    "id": 10,
    "user_id": 1,
    "plan_name": "basic",
    "end_date": "2027-02-24",
    "status": "active"
  }
}
```

- Common errors:
  - `400`: invalid plan or missing fields
  - `500`: create failure

## 7. Claim Endpoints

### POST `/claim/create` (Auth Required)

- Request body:

```json
{
  "policyId": 10,
  "incidentType": "upi_fraud",
  "description": "UPI transfer to unknown recipient",
  "amount": 2500
}
```

- Server checks:
  - required fields
  - policy exists
  - policy belongs to requester
  - incident covered by plan modules

- Success:

```json
{
  "success": true,
  "data": {
    "id": 21,
    "policy_id": 10,
    "status": "submitted",
    "claim_category": "FIR_LIGHT"
  }
}
```

- Common errors:
  - `400`: missing fields / incident not covered / invalid plan
  - `403`: unauthorized policy access
  - `404`: policy not found
  - `500`: create failure

## 8. Admin Endpoints (Auth + Admin Role)

### GET `/admin/metrics`

- Response shape differs (direct object):

```json
{
  "totalUsers": 12,
  "totalPolicies": 20,
  "totalClaims": 9,
  "approvedClaims": 3,
  "rejectedClaims": 2,
  "totalPayout": 5400,
  "totalExposure": 7800
}
```

### GET `/admin/claims`

- Success:

```json
{
  "success": true,
  "data": []
}
```

### PATCH `/admin/claims/:id/status`

- Request body:

```json
{
  "status": "under_review",
  "adminNote": "Need transaction screenshot"
}
```

- Allowed status values:
  - `submitted`
  - `under_review`
  - `approved`
  - `rejected`

- Success:

```json
{
  "success": true,
  "message": "Claim status updated"
}
```

- Common errors:
  - `400`: invalid claim ID/status or finalized claim update attempt
  - `404`: claim not found
  - `500`: update failure

### GET `/admin/claims/:id/history`

- Success:

```json
{
  "success": true,
  "data": [
    {
      "id": 5,
      "claim_id": 21,
      "previous_status": "submitted",
      "new_status": "under_review",
      "changed_by": 2,
      "changed_at": "2026-02-24 14:20:00"
    }
  ]
}
```

### POST `/admin/claim/update` (Legacy Compatibility)

- Legacy route retained; internally uses same update logic.
- Request body must include:

```json
{
  "claimId": 21,
  "status": "approved",
  "adminNote": "Verified evidence"
}
```

- Notes:
  - Prefer `PATCH /admin/claims/:id/status` for new integrations.

## 9. DBS Endpoints (Auth Required)

### POST `/dbs/submit`

- Request body:

```json
{
  "answers": [
    { "score": 10 },
    { "score": 6 }
  ]
}
```

- Notes:
  - Backend starts from baseline score `50`
  - Clamped to range `0..100`

- Success:

```json
{
  "success": true,
  "score": 66
}
```

### GET `/dbs/latest`

- Success (existing record):

```json
{
  "success": true,
  "data": {
    "id": 4,
    "user_id": 1,
    "score": 66,
    "created_at": "2026-02-24 15:00:00"
  }
}
```

- Success (no record fallback):

```json
{
  "success": true,
  "data": {
    "score": 70,
    "status": "not_assessed"
  }
}
```

## 10. Receipt Endpoint (Auth Required)

### GET `/receipt/:policyId`

- Access:
  - admin can view any receipt
  - user can view own receipt only

- Success:

```json
{
  "success": true,
  "data": {
    "id": 30,
    "receipt_number": "RCPT-2026-1739980000000",
    "user_id": 1,
    "policy_id": 10,
    "plan_name": "basic",
    "premium_amount": 499,
    "created_at": "2026-02-24 10:05:00"
  }
}
```

- Common errors:
  - `403`: access denied
  - `404`: receipt not found
  - `500`: retrieval failure

## 11. Claim Status Vocabulary and Duplicate Note

- Status vocabulary:
  - `submitted`
  - `under_review`
  - `approved`
  - `rejected`

- Duplicate claim behavior:
  - Frontend currently performs guard checks for active duplicates.
  - Backend hard idempotency for duplicate claim prevention is not strict for direct API replay.

## 12. Related Documents

- Product/system specification: `docs/sambhav-spec.md`
- API quick matrix: `docs/api-list.md`
- Project setup guide: `README.md`
- Deployment runbook: `docs/deployment-runbook.md`

## 13. Operational Notes (No Contract Change)

- Local frontend expects backend availability at `VITE_API_URL`.
- Standard backend readiness check is `GET /test`.
- On Render free tier, backend may cold-start after idle; first request latency can spike.
- Free-tier local disk persistence is not guaranteed for SQLite runtime data across restarts.
- Canonical runtime DB file path in code is `backend/sambhav.db`.
