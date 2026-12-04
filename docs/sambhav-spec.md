# Sambhav Product and System Specification

## 1. Purpose

Sambhav is an academic prototype for digital protection.  
It is designed to reduce cyber-loss impact through:

- prevention signals (DBS score),
- modular protection plans,
- guided claim workflows,
- admin review and audit history.

## 2. Problem Statement

Many users face digital fraud but have limited clarity on:

- preventive behavior quality,
- protection eligibility,
- claim handling visibility.

Sambhav addresses this with a lightweight, integrated flow from risk awareness to claim resolution.

## 3. Product Goals

- Provide a prevention-first user experience.
- Keep claim journeys structured and understandable.
- Enable admin visibility into claims, risk, and payout exposure.
- Remain deployment-friendly for academic demonstrations.

## 4. User Roles

### 4.1 User

- Sign up and log in
- Activate policy plans
- View policies and receipts
- Submit claims
- Submit DBS assessments and track latest score

### 4.2 Admin

- Access admin-only routes
- View all claims
- Update claim status (`submitted`, `under_review`, `approved`, `rejected`)
- Add admin notes and view claim history
- View risk/financial metrics

## 5. Core End-to-End Flows

### 5.1 Auth Flow

1. User signs up with name, email, and password.
2. User logs in and receives JWT.
3. Frontend stores token and attaches it to protected API requests.

### 5.2 Policy Activation Flow

1. User selects a plan (`basic`, `advanced`) and duration.
2. User confirms purchase in confirmation step.
3. Frontend calls `POST /policy/create` with `{ planName, endDate }`.
4. Backend creates policy and linked receipt entry.

### 5.3 Claim Flow

1. User opens claim form and selects policy + incident type.
2. Incident options are filtered by plan coverage modules.
3. Frontend blocks duplicates for active status on same `policy + incident`.
4. Backend validates policy ownership and coverage before creating claim.

### 5.4 DBS Flow

1. User accesses DBS test page and answers questionnaire.
2. Frontend sends answer scores to `POST /dbs/submit`.
3. Backend stores total score and serves latest score via `GET /dbs/latest`.

### 5.5 Admin Claim Review Flow

1. Admin opens claim list.
2. Admin updates status and optional note.
3. Backend writes claim status update and claim status history.
4. Admin can fetch timeline/history per claim.

### 5.6 Receipt Flow

1. User/admin requests `GET /receipt/:policyId`.
2. Backend enforces ownership unless requester is admin.
3. Receipt details are returned if available.

## 6. Claim Lifecycle States

- `submitted`
- `under_review`
- `approved`
- `rejected`

Final states: `approved`, `rejected` (no further transitions).

## 7. Functional Scope Status

| Area | Status | Notes |
|---|---|---|
| Auth | Complete | JWT-based signup/login |
| User Dashboard | Complete | Summary + activity-driven modules |
| Policy Activation | Complete | Plan selection + confirm + create |
| Claims (User) | Complete | Create flow with coverage filtering |
| Claims (Admin) | Complete | Status update + history |
| DBS | Complete | Submit + latest score |
| Receipts | Complete | Policy-based receipt retrieval |
| Public Narrative Pages | Complete | Includes legal/support pages |
| Admin Policy/User Management | Partial | Endpoint coverage limited |

## 8. Non-Functional Notes

### 8.1 Security Assumptions

- JWT secret is required in backend env.
- Protected endpoints require bearer token.
- Role checks gate admin routes.

### 8.2 Data and Persistence

- SQLite is used for all persistence.
- Tables include users, policies, claims, claim status history, dbs_scores, receipts.
- Canonical runtime DB file is `backend/sambhav.db`.

### 8.3 Current Constraints

- Duplicate claim prevention is frontend-guarded; backend hard block is limited.
- Premium in receipt generation is fixed in backend logic.
- This is an academic prototype, not a regulated insurance product.
- On Render free tier, idle cold starts and non-durable local disk behavior can affect demo continuity.

### 8.4 Deployment Operations

- Backend health endpoint: `GET /test`.
- Keepalive monitors can reduce cold starts on free tier.
- Durable persistence requires paid persistent storage or managed database migration.

## 9. Demo Evaluation Notes

For demos, focus on:

1. policy activation,
2. claim submission,
3. admin review,
4. DBS update effect on dashboard,
5. receipt retrieval and role-based access behavior.

## 10. Related Documents

- API contract: `docs/api.md`
- API quick list: `docs/api-list.md`
- Project entrypoint and setup: `README.md`
