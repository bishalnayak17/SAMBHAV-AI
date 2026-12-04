# Sambhav Architecture Diagrams (Strict Current Implementation)

This document reflects the current implementation in code, including legacy and known behavior quirks.

## 1. Source of Truth References

- Backend app entry and route mounting: `backend/app.js`
- Backend routes: `backend/routes/authRoutes.js`, `backend/routes/userRoutes.js`, `backend/routes/policyRoutes.js`, `backend/routes/claimRoutes.js`, `backend/routes/adminRoutes.js`, `backend/routes/dbsRoutes.js`, `backend/routes/receiptRoutes.js`
- Backend controllers: `backend/controllers/authController.js`, `backend/controllers/userController.js`, `backend/controllers/policyController.js`, `backend/controllers/claimController.js`, `backend/controllers/adminController.js`, `backend/controllers/dbsController.js`, `backend/controllers/receiptController.js`
- DB schema and migrations: `backend/config/db.js`
- DB access models: `backend/models/userModel.js`, `backend/models/policyModel.js`, `backend/models/claimModel.js`, `backend/models/dbsModel.js`, `backend/models/receiptModel.js`
- Frontend routing map: `frontend/frontend/src/routes/AppRoutes.jsx`, `frontend/frontend/src/routes/ProtectedRoute.jsx`

## 2. Zero-Level DFD (Context Diagram)

```mermaid
flowchart LR
  U[Visitor / User]
  A[Admin]
  P0((P0 Sambhav Digital Protection System))

  U -->|Signup/Login\nPolicy activation\nClaim submit\nDBS submit\nReceipt request\nSummary/Policies/Claims fetch| P0
  A -->|Metrics fetch\nClaims fetch\nStatus update\nHistory fetch| P0

  P0 -->|Auth responses\nDashboard/policy/claim data\nDBS result/latest score\nReceipt data| U
  P0 -->|Metrics data\nClaims data\nUpdate/history responses| A
```

## 3. Level-1 DFD (Process Decomposition)

```mermaid
flowchart LR
  U[Visitor / User]
  A[Admin]

  subgraph PROC[Processes]
    P1((P1 Authentication))
    P2((P2 User Summary & Retrieval))
    P3((P3 Policy Activation + Receipt Generation))
    P4((P4 Claim Submission))
    P5((P5 DBS Scoring))
    P6((P6 Receipt Retrieval))
    P7((P7 Admin Claim Operations + Metrics))
  end

  subgraph DS[Data Stores]
    D1[(D1 users)]
    D2[(D2 policies)]
    D3[(D3 claims)]
    D4[(D4 claim_status_history)]
    D5[(D5 dbs_scores)]
    D6[(D6 receipts)]
  end

  U -->|POST /auth/signup\nPOST /auth/login| P1
  P1 --> D1
  D1 --> P1
  P1 -->|token + user profile| U

  U -->|GET /user/summary\nGET /user/policies\nGET /user/claims| P2
  D2 --> P2
  D3 --> P2
  D5 --> P2
  P2 -->|summary/policies/claims data| U

  U -->|POST /policy/create| P3
  P3 --> D2
  P3 --> D6
  P3 -->|policy creation response| U

  U -->|POST /claim/create| P4
  D2 --> P4
  P4 --> D3
  P4 -->|claim creation response| U

  U -->|POST /dbs/submit\nGET /dbs/latest| P5
  P5 --> D5
  D5 --> P5
  P5 -->|DBS submission/latest score response| U

  U -->|GET /receipt/:policyId| P6
  D6 --> P6
  P6 -->|receipt response| U

  A -->|GET /admin/metrics\nGET /admin/claims\nPATCH /admin/claims/:id/status\nGET /admin/claims/:id/history\nPOST /admin/claim/update (legacy)| P7
  D1 --> P7
  D2 --> P7
  D3 --> P7
  D4 --> P7
  P7 --> D3
  P7 --> D4
  P7 -->|metrics/claims/update/history responses| A
```

Auth/role guard note:
- `P2` to `P6` are protected by bearer-token auth middleware.
- `P7` is protected by bearer-token auth and admin role middleware.

## 4. Flow Diagram (Primary End-to-End Product Flow)

```mermaid
flowchart TD
  A[Visitor] --> B{Has account?}
  B -- No --> C[POST /auth/signup]
  B -- Yes --> D[POST /auth/login]
  C --> D

  D --> E{Role after login}
  E -- User --> F[User Dashboard]
  E -- Admin --> G[Admin Dashboard]

  F --> H[Plans]
  H --> I[ConfirmPlan]
  I --> J[POST /policy/create]
  J --> K[Policies]

  F --> L[New Claim]
  L --> M[POST /claim/create]
  M --> N[Policy Details]

  F --> O[DBS Test]
  O --> P[POST /dbs/submit]
  P --> Q[GET /dbs/latest]
  Q --> F

  F --> R[Receipt View]
  R --> S[GET /receipt/:policyId]

  G --> T[GET /admin/metrics]
  G --> U[GET /admin/claims]
  U --> V[PATCH /admin/claims/:id/status\nor POST /admin/claim/update]
  U --> W[GET /admin/claims/:id/history]

  N --> X[Claim state: submitted/under_review/approved/rejected]
  V --> X
  W --> X
  S --> Y[Receipt available]
  Q --> Z[Dashboard summary/DBS context updated]
```

## 5. Use Case Diagram

```mermaid
flowchart LR
  V((Visitor))
  U((Authenticated User))
  A((Admin))

  A -. specialized role .-> U

  UC1([View Public Pages])
  UC2([Sign Up])
  UC3([Log In])
  UC4([View Dashboard Summary])
  UC5([Activate Policy\n(Plans + ConfirmPlan)])
  UC6([View Policies / Policy Details])
  UC7([Submit Claim])
  UC8([Submit DBS / View Latest DBS])
  UC9([View Receipt])
  UC10([View Admin Metrics])
  UC11([View All Claims])
  UC12([Update Claim Status])
  UC13([View Claim History])

  V --> UC1
  V --> UC2
  V --> UC3

  U --> UC4
  U --> UC5
  U --> UC6
  U --> UC7
  U --> UC8
  U --> UC9

  A --> UC10
  A --> UC11
  A --> UC12
  A --> UC13
```

Admin-only relationship note:
- `UC10` to `UC13` require authenticated admin role.

## 6. ER Diagram (Physical Schema as Implemented)

```mermaid
erDiagram
  USERS {
    INTEGER id PK
    TEXT name
    TEXT email UK
    TEXT password_hash
    TEXT role
    DATETIME created_at
  }

  POLICIES {
    INTEGER id PK
    INTEGER user_id FK
    TEXT plan_name
    DATETIME start_date
    DATETIME end_date
    TEXT status
  }

  CLAIMS {
    INTEGER id PK
    INTEGER policy_id FK
    INTEGER user_id FK
    TEXT incident_type
    TEXT description
    REAL amount
    TEXT claim_category
    TEXT status
    INTEGER reviewed_by FK
    TEXT reviewed_at
    TEXT admin_note
    DATETIME created_at
  }

  CLAIM_STATUS_HISTORY {
    INTEGER id PK
    INTEGER claim_id FK
    TEXT previous_status
    TEXT new_status
    INTEGER changed_by FK
    TEXT changed_at
  }

  DBS_SCORES {
    INTEGER id PK
    INTEGER user_id FK
    INTEGER score
    DATETIME created_at
  }

  RECEIPTS {
    INTEGER id PK
    TEXT receipt_number UK
    INTEGER user_id FK
    INTEGER policy_id FK
    TEXT plan_name
    INTEGER premium_amount
    DATETIME created_at
  }

  USERS ||--o{ POLICIES : owns
  USERS ||--o{ CLAIMS : submits
  USERS ||--o{ CLAIMS : reviews_optional
  POLICIES ||--o{ CLAIMS : has
  CLAIMS ||--o{ CLAIM_STATUS_HISTORY : status_changes
  USERS ||--o{ CLAIM_STATUS_HISTORY : changed_by
  USERS ||--o{ DBS_SCORES : has
  USERS ||--o{ RECEIPTS : receives
  POLICIES ||--o{ RECEIPTS : linked_to
```

Cardinality note:
- Database schema allows multiple receipts for one policy (`POLICIES 1..* RECEIPTS`), while current application flow typically creates one receipt per policy on creation.

## 7. Accuracy Notes (Implementation Quirks)

1. Legacy admin endpoint `POST /admin/claim/update` is active and routes to the same update logic as `PATCH /admin/claims/:id/status`.
2. DBS score logic starts with baseline `50`, adds incoming answer scores, then clamps to range `0..100`.
3. `claimCategories` includes `fake_shopping`, but plan coverage validation is enforced by `planModules`; non-covered incidents can be rejected despite category mapping.
4. Policy creation currently stores receipt premium as fixed `499`.
5. `GET /admin/metrics` returns a direct metrics object (not wrapped as `{ success, data }`).

