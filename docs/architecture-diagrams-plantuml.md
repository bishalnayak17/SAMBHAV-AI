# Sambhav Architecture Diagrams (PlantUML, Strict Current Implementation)

This is the PlantUML equivalent of the Mermaid architecture pack, aligned with current code behavior.

## 1. Zero-Level DFD (Context Diagram)

```plantuml
@startuml
left to right direction

actor "Visitor / User" as User
actor Admin

rectangle "P0 Sambhav Digital Protection System" as P0

User --> P0 : Signup/Login\nPolicy activation\nClaim submit\nDBS submit\nReceipt request\nSummary/Policies/Claims fetch
Admin --> P0 : Metrics fetch\nClaims fetch\nStatus update\nHistory fetch

P0 --> User : Auth responses\nDashboard/policy/claim data\nDBS result/latest score\nReceipt data
P0 --> Admin : Metrics data\nClaims data\nUpdate/history responses
@enduml
```

## 2. Level-1 DFD (Process Decomposition)

```plantuml
@startuml
left to right direction

actor "Visitor / User" as User
actor Admin

rectangle "P1 Authentication" as P1
rectangle "P2 User Summary & Retrieval" as P2
rectangle "P3 Policy Activation + Receipt Generation" as P3
rectangle "P4 Claim Submission" as P4
rectangle "P5 DBS Scoring" as P5
rectangle "P6 Receipt Retrieval" as P6
rectangle "P7 Admin Claim Operations + Metrics" as P7

database "D1 users" as D1
database "D2 policies" as D2
database "D3 claims" as D3
database "D4 claim_status_history" as D4
database "D5 dbs_scores" as D5
database "D6 receipts" as D6

User --> P1 : POST /auth/signup\nPOST /auth/login
P1 --> D1
D1 --> P1
P1 --> User : token + user profile

User --> P2 : GET /user/summary\nGET /user/policies\nGET /user/claims
D2 --> P2
D3 --> P2
D5 --> P2
P2 --> User : summary/policies/claims data

User --> P3 : POST /policy/create
P3 --> D2
P3 --> D6
P3 --> User : policy creation response

User --> P4 : POST /claim/create
D2 --> P4
P4 --> D3
P4 --> User : claim creation response

User --> P5 : POST /dbs/submit\nGET /dbs/latest
P5 --> D5
D5 --> P5
P5 --> User : DBS submission/latest score response

User --> P6 : GET /receipt/:policyId
D6 --> P6
P6 --> User : receipt response

Admin --> P7 : GET /admin/metrics\nGET /admin/claims\nPATCH /admin/claims/:id/status\nGET /admin/claims/:id/history\nPOST /admin/claim/update (legacy)
D1 --> P7
D2 --> P7
D3 --> P7
D4 --> P7
P7 --> D3
P7 --> D4
P7 --> Admin : metrics/claims/update/history responses

note bottom
P2-P6 require bearer-token auth.
P7 requires bearer-token auth + admin role.
end note
@enduml
```

## 3. Flow Diagram (Primary End-to-End Product Flow)

```plantuml
@startuml
start

if (Has account?) then (No)
  :POST /auth/signup;
endif

:POST /auth/login;

if (Role == admin?) then (Yes)
  :Admin Dashboard;
  :GET /admin/metrics;
  :GET /admin/claims;
  :PATCH /admin/claims/:id/status\nor POST /admin/claim/update;
  :GET /admin/claims/:id/history;
  :Claim state pending/reviewed/finalized;
else (No)
  :User Dashboard;
  fork
    :Plans -> ConfirmPlan -> POST /policy/create -> Policies;
  fork again
    :New Claim -> POST /claim/create -> Policy Details;
  fork again
    :DBS Test -> POST /dbs/submit -> GET /dbs/latest -> Dashboard updated;
  fork again
    :Receipt View -> GET /receipt/:policyId -> Receipt available;
  end fork
endif

stop
@enduml
```

## 4. Use Case Diagram

```plantuml
@startuml
left to right direction

actor Visitor
actor "Authenticated User" as User
actor Admin

Admin --|> User

rectangle "Sambhav System" {
  usecase "View Public Pages" as UC1
  usecase "Sign Up" as UC2
  usecase "Log In" as UC3
  usecase "View Dashboard Summary" as UC4
  usecase "Activate Policy\n(Plans + ConfirmPlan)" as UC5
  usecase "View Policies / Policy Details" as UC6
  usecase "Submit Claim" as UC7
  usecase "Submit DBS / View Latest DBS" as UC8
  usecase "View Receipt" as UC9
  usecase "View Admin Metrics" as UC10
  usecase "View All Claims" as UC11
  usecase "Update Claim Status" as UC12
  usecase "View Claim History" as UC13
}

Visitor --> UC1
Visitor --> UC2
Visitor --> UC3

User --> UC4
User --> UC5
User --> UC6
User --> UC7
User --> UC8
User --> UC9

Admin --> UC10
Admin --> UC11
Admin --> UC12
Admin --> UC13
@enduml
```

## 5. ER Diagram (Physical Schema as Implemented)

```plantuml
@startuml
hide methods
hide stereotypes

entity "users" as USERS {
  *id : INTEGER <<PK>>
  --
  name : TEXT
  email : TEXT <<UNIQUE>>
  password_hash : TEXT
  role : TEXT
  created_at : DATETIME
}

entity "policies" as POLICIES {
  *id : INTEGER <<PK>>
  --
  user_id : INTEGER <<FK>>
  plan_name : TEXT
  start_date : DATETIME
  end_date : DATETIME
  status : TEXT
}

entity "claims" as CLAIMS {
  *id : INTEGER <<PK>>
  --
  policy_id : INTEGER <<FK>>
  user_id : INTEGER <<FK>>
  incident_type : TEXT
  description : TEXT
  amount : REAL
  claim_category : TEXT
  status : TEXT
  reviewed_by : INTEGER <<FK>>
  reviewed_at : TEXT
  admin_note : TEXT
  created_at : DATETIME
}

entity "claim_status_history" as CLAIM_STATUS_HISTORY {
  *id : INTEGER <<PK>>
  --
  claim_id : INTEGER <<FK>>
  previous_status : TEXT
  new_status : TEXT
  changed_by : INTEGER <<FK>>
  changed_at : TEXT
}

entity "dbs_scores" as DBS_SCORES {
  *id : INTEGER <<PK>>
  --
  user_id : INTEGER <<FK>>
  score : INTEGER
  created_at : DATETIME
}

entity "receipts" as RECEIPTS {
  *id : INTEGER <<PK>>
  --
  receipt_number : TEXT <<UNIQUE>>
  user_id : INTEGER <<FK>>
  policy_id : INTEGER <<FK>>
  plan_name : TEXT
  premium_amount : INTEGER
  created_at : DATETIME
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
@enduml
```

## 6. Strict Accuracy Notes (Current Behavior)

1. Legacy admin endpoint `POST /admin/claim/update` is active (compat route).
2. DBS score logic starts at baseline `50`, adds answer scores, clamps to `0..100`.
3. `claimCategories` includes `fake_shopping`, but plan coverage checks are enforced by `planModules`, so non-covered incidents may be rejected.
4. Policy creation currently stores fixed premium amount `499` in receipts.
5. `GET /admin/metrics` returns a direct object (not `{ success, data }` wrapper).

