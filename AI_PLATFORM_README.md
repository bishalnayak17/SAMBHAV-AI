# Sambhav - AI-Powered Digital Protection Platform

A comprehensive prevention-first digital protection platform with AI integration across all features.

## 🤖 AI Features Overview

### Core AI Capabilities
1. **AI Chat Assistant** - Contextual help across all pages
2. **AI Risk Assessment** - Behavioral fraud risk scoring with explanations
3. **AI Claim Analysis** - Fraud probability, investigation steps, coverage validation
4. **AI Policy Recommendations** - Personalized plan selection based on risk profile
5. **AI Dashboard Insights** - Personalized protection health and priority actions
6. **AI Fraud Detection** (Admin) - Pattern detection, anomaly scoring, suspicious claims
7. **AI Predictive Analytics** (Admin) - Risk forecasting, trend analysis, threshold alerts
8. **AI Fraud Alerts** (Admin) - Real-time high-risk claim monitoring
9. **AI User Analysis** (Admin) - Comprehensive user profiling with risk assessment

---

## 🏗️ Architecture

### Backend (Node.js + Express + SQLite)
```
backend/
├── services/
│   ├── aiService.js          # Core AI service with 9 AI functions
│   ├── riskService.js        # Legacy risk service (deprecated)
│   ├── dbService.js          # Database operations
│   └── dbMigration.js        # Schema migrations
├── routes/
│   ├── aiRoutes.js           # 10 AI-powered endpoints
│   ├── adminRoutes.js        # Admin + AI endpoints
│   ├── userRoutes.js         # User + AI insights
│   └── ...other routes
├── controllers/
│   ├── claimController.js    # AI claim analysis on creation
│   ├── policyController.js   # AI policy recommendation
│   ├── dbsController.js      # AI risk assessment on DBS submit
│   ├── userController.js     # AI dashboard insights
│   └── adminController.js    # AI fraud detection, predictive analytics
├── models/                   # Data models
├── config/db.js              # SQLite with auto-migrations
└── utils/                    # Plan modules, claim categories
```

### Frontend (React 19 + Vite + Framer Motion)
```
frontend/frontend/src/
├── components/
│   ├── ai/
│   │   ├── AIChatAssistant.jsx       # Floating AI chat widget
│   │   ├── AIDashboardInsights.jsx   # Personalized insights panel
│   │   ├── AIClaimAnalysis.jsx       # Claim fraud analysis modal
│   │   └── AIPolicyRecommendation.jsx # Plan recommendation widget
│   ├── dashboard/       # Dashboard cards with AI data
│   ├── common/          # Reusable UI components
│   └── layout/          # Page containers
├── pages/
│   ├── Dashboard.jsx              # Main dashboard + AI insights + chat
│   ├── PolicyDetails.jsx          # Policy + AI recommendation + claim analysis
│   ├── NewClaim.jsx               # Claim creation + chat
│   ├── ConfirmPlan.jsx            # Plan confirmation + AI recommendation
│   └── admin/
│       ├── AdminDashboard.jsx     # AI fraud detection, predictions, alerts
│       ├── AdminClaims.jsx        # Claims list + AI analysis modal
│       ├── AdminUserAnalysis.jsx  # Comprehensive user AI profiling
│       └── AdminUsers/Policies.jsx # Placeholder pages
├── services/api.js         # Axios with auto JWT
├── context/AuthContext.jsx # Auth state management
└── routes/AppRoutes.jsx    # All route definitions
```

---

## 🔌 AI API Endpoints

### User-Facing (JWT Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/risk-assessment` | Comprehensive risk scoring |
| POST | `/ai/analyze-claim` | Claim fraud analysis |
| POST | `/ai/recommend-policy` | Personalized plan recommendation |
| GET | `/ai/dashboard-insights` | Personalized dashboard insights |
| POST | `/ai/chat` | Contextual AI chat assistant |
| GET | `/user/dashboard-insights` | User dashboard insights |

### Admin-Facing (JWT + Admin Role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/fraud-detection` | System-wide fraud pattern detection |
| GET | `/admin/predict-risk` | Predictive risk analytics (30-day forecast) |
| GET | `/admin/fraud-alerts` | Real-time high-risk claim alerts |
| GET | `/admin/user-analysis/:userId` | Comprehensive user AI profiling |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Gemini API Key (for AI features)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your GEMINI_API_KEY and JWT_SECRET
npm run start
# Runs on https://sambhav-ai-u4pc.onrender.com
```

### Frontend Setup
```bash
cd frontend/frontend
npm install
cp .env.example .env
# Edit .env with VITE_API_URL=https://sambhav-ai-u4pc.onrender.com
npm run dev
# Runs locally (e.g., http://localhost:5173)
```

### Environment Variables

**Backend (.env)**
```env
JWT_SECRET=your_secure_random_secret
PORT=5001
FRONTEND_URL=https://sambhav-ai-u4pc.onrender.com
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

**Frontend (.env)**
```env
VITE_API_URL=https://sambhav-ai-u4pc.onrender.com
```

---

## 🎯 AI Integration Points

### 1. Dashboard (`/dashboard`)
- **AI Insights Panel** - Protection health score, priority actions, trend analysis
- **AI Chat Assistant** - Floating widget for contextual help

### 2. Policy Details (`/policies/:id`)
- **AI Policy Recommendation** - Personalized plan suggestion with reasoning
- **AI Claim Analysis** - Per-claim fraud analysis modal
- **AI Chat Assistant** - Contextual assistance

### 3. New Claim (`/claims/new`)
- **AI Chat Assistant** - Guidance during claim submission
- Backend runs AI analysis on claim creation

### 4. Confirm Plan (`/plans/confirm`)
- **AI Policy Recommendation** - Validates plan choice before purchase
- **AI Chat Assistant** - Answers questions during confirmation

### 4. Admin Dashboard (`/admin`)
- **AI Fraud Detection** - Patterns, anomalies, suspicious claims, recommendations
- **AI Predictive Risk** - 4-week forecast, key drivers, threshold alerts
- **AI Fraud Alerts** - Real-time high-risk claim monitoring

### 5. Admin Claims (`/admin/claims`)
- **AI Claim Analysis** - Per-claim fraud analysis modal for admins

### 6. Admin User Analysis (`/admin/user-analysis/:id`)
- **Comprehensive AI Profiling** - Risk assessment, policy recommendation, insights

---

## 🧠 AI Service Details

### Risk Assessment (`assessRisk`)
- Input: User activity snapshot (claims, DBS, policies, amounts)
- Output: Score (0-100), level, explanation, factors, recommendations, confidence
- Fallback: Local heuristic scoring

### Claim Analysis (`analyzeClaim`)
- Input: Claim data + user context (DBS, policies, history)
- Output: Fraud probability, priority, coverage validation, investigation steps, red flags, recommended action

### Policy Recommendation (`recommendPolicy`)
- Input: User profile + activity (DBS, claims, coverage gaps)
- Output: Recommended plan, confidence, reasoning, gaps, savings estimate, alignment

### Fraud Detection (`detectFraudPatterns`)
- Input: Recent claims + user behavior summary
- Output: Patterns, anomaly score, suspicious claims, recommendations, risk trend

### Predictive Analytics (`predictRiskTrends`)
- Input: Historical risk data + claim trends
- Output: Predicted score, trend direction, key drivers, 4-week forecast, alert threshold

### Dashboard Insights (`generateDashboardInsights`)
- Input: User data + system metrics
- Output: Insights array, health score, priority actions, trend

### Chat Assistant (`aiAssistant`)
- Input: User message + context (role, DBS, policies, claims, risk)
- Output: Contextual response with platform knowledge

---

## 📊 Database Schema (Extended)

```sql
-- Users table now includes AI risk fields
ALTER TABLE users ADD COLUMN risk_score INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN risk_level VARCHAR(10) DEFAULT 'low';

-- Existing tables: policies, claims, claim_status_history, dbs_scores, receipts
```

Auto-migrations run on startup via `config/db.js`.

---

## 🔐 Security

- JWT authentication on all protected routes
- Role-based access control (user/admin)
- Input validation and sanitization
- Rate limiting ready (add middleware)
- AI responses validated and sanitized
- No sensitive data in AI prompts

---

## 🎨 UI/UX Features

- **Framer Motion** animations throughout
- **Responsive design** - mobile-first with collapsible sidebar
- **CSS Variables** for theming (light mode)
- **Accessible** - ARIA labels, semantic HTML, keyboard navigation
- **Loading states** - Skeletons, spinners, progressive disclosure
- **Error boundaries** - Graceful degradation when AI unavailable

---

## 📝 Deployment Notes

### Render Free Tier
- Backend cold-starts after idle (add keepalive)
- SQLite on ephemeral disk - data not persistent across deploys
- Use paid plan + persistent disk for production

### Environment Setup
```bash
# Backend
JWT_SECRET=<strong-secret>
GEMINI_API_KEY=<from Google AI Studio>
PORT=5000
FRONTEND_URL=<your-frontend-domain>

# Frontend
VITE_API_URL=<your-backend-url>
```

### Post-Deploy Smoke Test
1. Health check: `GET /test`
2. Signup/login flow
3. Plan activation → policy creation
4. Claim submission → AI analysis
5. Admin dashboard → AI fraud detection
6. DBS test → AI risk assessment
7. Chat assistant on all pages

---

## 🛠️ Development

### Adding New AI Features
1. Add function to `backend/services/aiService.js`
2. Add endpoint to `backend/routes/aiRoutes.js`
3. Add frontend component in `components/ai/`
4. Integrate into relevant pages

### Testing AI Locally
- Set `GEMINI_API_KEY` in backend/.env
- Falls back to local heuristics if API unavailable
- Check console for `[GEMINI]` logs

---

## 📚 Documentation

- `docs/sambhav-spec.md` - Product specification
- `docs/api.md` - Full API contracts
- `docs/api-list.md` - Quick endpoint reference
- `docs/deployment-runbook.md` - Operations guide
- `docs/architecture-diagrams.md` - System diagrams
- `AI_PLATFORM_README.md` - This file

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Add AI feature following patterns
4. Update documentation
5. Submit PR

---

## ⚠️ Known Limitations

1. **Duplicate claim prevention** - Frontend-guarded only
2. **Premium calculation** - Fixed in backend (₹499/₹999)
3. **Admin user/policy listing** - Placeholder pages
4. **Free tier persistence** - SQLite data not durable
5. **AI rate limits** - Subject to Gemini API quotas

---

## 📄 License

Academic prototype - not for production use without proper security review and compliance validation.

---

**Built with**: React 19, Node.js, Express 5, SQLite, Gemini AI, Framer Motion, Vite 7