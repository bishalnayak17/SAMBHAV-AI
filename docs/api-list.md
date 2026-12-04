# Sambhav API Quick Reference

| Method | Path | Auth Role | Purpose |
|---|---|---|---|
| GET | `/test` | Public | Backend health check |
| POST | `/auth/signup` | Public | Create new user account |
| POST | `/auth/login` | Public | Authenticate and issue JWT |
| GET | `/user/summary` | User | Dashboard summary (`dbsScore`, counts) |
| GET | `/user/policies` | User | List authenticated user policies |
| GET | `/user/claims` | User | List authenticated user claims |
| POST | `/policy/create` | User | Create policy from selected plan |
| POST | `/claim/create` | User | Submit claim for selected policy/incident |
| POST | `/dbs/submit` | User | Submit DBS answers and store score |
| GET | `/dbs/latest` | User | Fetch latest DBS score |
| GET | `/receipt/:policyId` | User/Admin | Fetch receipt by policy ID |
| GET | `/admin/metrics` | Admin | Risk and financial summary metrics |
| GET | `/admin/claims` | Admin | List all claims |
| PATCH | `/admin/claims/:id/status` | Admin | Update claim status and review note |
| GET | `/admin/claims/:id/history` | Admin | Fetch status transition history |
| POST | `/admin/claim/update` | Admin | Legacy claim update route (compat) |

For full request/response contracts, see `docs/api.md`.
For deployment and health-check operations, see `docs/deployment-runbook.md`.
