const express = require('express');
const router = express.Router();
const db = require('../db');
const {
  assessRisk,
  analyzeClaim,
  recommendPolicy,
  detectFraudPatterns,
  generateDashboardInsights,
  aiAssistant,
  predictRiskTrends,
  matchQuickQuestion,
  pickVariant,
  groqChat,
  localRiskScore,
} = require('../services/aiService');

const { updateRiskInDb } = require('../services/dbService');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const claimModel = require('../models/claimModel');
const policyModel = require('../models/policyModel');
const dbsModel = require('../models/dbsModel');
const userModel = require('../models/userModel');

// ==========================================
// AI RISK ASSESSMENT
// ==========================================
router.post('/risk-assessment', authMiddleware, async (req, res) => {
  try {
    const userId = req.body?.userId || req.user?.id || 1;

    // Fetch real user activity data
    const [claimsRes, dbsRes, policiesRes] = await Promise.all([
      new Promise((resolve) => db.all("SELECT * FROM claims WHERE user_id = ?", [userId], (err, rows) => resolve(rows || []))),
      new Promise((resolve) => db.get("SELECT * FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", [userId], (err, row) => resolve(row))),
      new Promise((resolve) => db.all("SELECT * FROM policies WHERE user_id = ?", [userId], (err, rows) => resolve(rows || [])))
    ]);

    const activity = {
      totalClaims: claimsRes.length,
      dbsScore: dbsRes?.score || 70,
      loginCount: 12, // Could be fetched from session tracking
      totalClaimsEver: claimsRes.length,
      totalClaimAmount: claimsRes.reduce((sum, c) => sum + Number(c.amount || 0), 0),
      avgClaimAmount: claimsRes.length > 0 ? claimsRes.reduce((sum, c) => sum + Number(c.amount || 0), 0) / claimsRes.length : 0,
      policyCount: policiesRes.length,
      claimTypes: [...new Set(claimsRes.map(c => c.incident_type).filter(Boolean))],
      accountAgeDays: 365 // Could be calculated from user created_at
    };

    const result = await assessRisk(userId, activity);

    try {
      await updateRiskInDb(userId, result);
    } catch (dbErr) {
      console.warn('DB risk update warning:', dbErr.message);
    }

    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Risk-assessment error:', err);
    return res.status(500).json({ success: false, message: 'AI service failed', error: err.message });
  }
});

// ==========================================
// AI CLAIM ANALYSIS
// ==========================================
router.post('/analyze-claim', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const claimId = req.body?.claimId;

    if (!claimId) {
      return res.status(400).json({ success: false, message: 'claimId required' });
    }

    const claim = await claimModel.getClaimById(Number(claimId));
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    // Check ownership or admin
    if (req.user.role !== 'admin' && claim.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Get user context
    const [user, dbsRes, policies] = await Promise.all([
      userModel.findUserById(userId),
      dbsModel.getLatestScore(userId),
      policyModel.getPoliciesByUserId(userId)
    ]);

    const userContext = {
      dbsScore: dbsRes?.score || 70,
      policyCount: policies?.length || 0,
      totalClaims: (await claimModel.getClaimsByUserId(userId))?.length || 0,
      riskLevel: user?.risk_level || 'unknown'
    };

    const result = await analyzeClaim(claim, userContext);

    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Claim analysis error:', err);
    return res.status(500).json({ success: false, message: 'Analysis failed', error: err.message });
  }
});

// ==========================================
// AI POLICY RECOMMENDATION
// ==========================================
router.post('/recommend-policy', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const [user, dbsRes, claims, policies] = await Promise.all([
      userModel.findUserById(userId),
      dbsModel.getLatestScore(userId),
      claimModel.getClaimsByUserId(userId),
      policyModel.getPoliciesByUserId(userId)
    ]);

    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      riskScore: user.risk_score,
      riskLevel: user.risk_level
    };

    const userActivity = {
      dbsScore: dbsRes?.score || 70,
      totalClaims: claims?.length || 0,
      claimTypes: [...new Set(claims?.map(c => c.incident_type).filter(Boolean) || [])],
      policyCount: policies?.length || 0,
      totalClaimAmount: claims?.reduce((sum, c) => sum + Number(c.amount || 0), 0) || 0
    };

    const result = await recommendPolicy(userProfile, userActivity);

    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Policy recommendation error:', err);
    return res.status(500).json({ success: false, message: 'Recommendation failed', error: err.message });
  }
});

// ==========================================
// AI FRAUD DETECTION (Admin)
// ==========================================
router.post('/fraud-detection', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    // Get recent claims for pattern analysis
    const claims = await claimModel.getAllClaims();
    const recentClaims = claims.slice(0, 50);

    // Get user behavior summary
    const users = await new Promise((resolve) => db.all("SELECT id, risk_score, risk_level FROM users", [], (err, rows) => resolve(rows || [])));

    const userBehavior = {
      totalUsers: users.length,
      highRiskUsers: users.filter(u => u.risk_level === 'high').length,
      mediumRiskUsers: users.filter(u => u.risk_level === 'medium').length,
      avgRiskScore: users.reduce((sum, u) => sum + (u.risk_score || 0), 0) / users.length || 0
    };

    const result = await detectFraudPatterns(recentClaims, userBehavior);

    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Fraud detection error:', err);
    return res.status(500).json({ success: false, message: 'Fraud detection failed', error: err.message });
  }
});

// ==========================================
// AI DASHBOARD INSIGHTS
// ==========================================
router.get('/dashboard-insights', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const [user, summaryRes, dbsRes, policies, claims] = await Promise.all([
      userModel.findUserById(userId),
      new Promise((resolve) => db.get("SELECT COUNT(*) as policyCount FROM policies WHERE user_id = ?", [userId], (err, row) => resolve(row))),
      dbsModel.getLatestScore(userId),
      policyModel.getPoliciesByUserId(userId),
      claimModel.getClaimsByUserId(userId)
    ]);

    const userData = {
      id: user.id,
      name: user.name,
      role: user.role,
      riskScore: user.risk_score,
      riskLevel: user.risk_level,
      dbsScore: dbsRes?.score || 70,
      policyCount: policies?.length || 0,
      claimCount: claims?.length || 0,
      activeClaims: claims?.filter(c => ['submitted', 'under_review'].includes(c.status)).length || 0,
      totalClaimAmount: claims?.reduce((sum, c) => sum + Number(c.amount || 0), 0) || 0
    };

    const result = await generateDashboardInsights(userData, {});

    // ---- NEW: AI-powered behavior analysis embedded in dashboard insights ----
    const behaviorRisk = await computeBehaviorRisk(userId);

    const finalInsights = {
      ...result,
      behaviorRisk,
    };

    return res.json({ success: true, ...finalInsights });
  } catch (err) {
    console.error('Dashboard insights error:', err);
    return res.status(500).json({ success: false, message: 'Insights failed', error: err.message });
  }
});

// ==========================================
// LOG EVENT ENDPOINT – captures every important user action for AI analysis
// ==========================================
router.post('/log-event', authMiddleware, async (req, res) => {
  try {
    // Expected payload: { userId, event, details? }
    const { userId, event, details } = req.body;

    // Basic validation
    if (!userId || !event) {
      return res.status(400).json({ success: false, message: 'Missing userId or event' });
    }

    // Store the event – details are optional JSON
    await db.run(
      `INSERT INTO user_events (user_id, event_type, details, ip) VALUES (?, ?, ?, ?)`,
      [userId, event, JSON.stringify(details || {}), req.ip]
    );

    res.json({ success: true, message: 'Event logged' });
  } catch (err) {
    console.error('⚠️  /log-event error:', err);
    res.status(500).json({ success: false, message: 'Failed to log event' });
  }
});

// ==========================================
// BEHAVIOR ANALYSIS – AI-driven risk assessment using logged events + DBS score
// ==========================================
router.post('/behavior-analysis', authMiddleware, async (req, res) => {
  try {
    const { userId, periodDays = 30 } = req.body; // period in days, default 30

    // ---- 1️⃣  Gather raw data from the DB -----------------------
    const user = await db.get(
      `SELECT id, risk_score, risk_level FROM users WHERE id = ?`,
      [userId]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Login failures (last <periodDays> days)
    const loginFailures = await db.all(
      `SELECT COUNT(*) as cnt FROM user_events
         WHERE user_id = ? AND event_type = 'login_failed'
         AND created_at >= datetime('now', ?)`,
      [userId, `-${periodDays} days`]
    );

    // Total claim amount (last <periodDays> days)
    const claimAmount = await db.all(
      `SELECT SUM(amount) as total FROM claims
         WHERE user_id = ? AND created_at >= datetime('now', ?)`,
      [userId, `-${periodDays} days`]
    );

    // Number of claims (last <periodDays> days)
    const claimCount = await db.all(
      `SELECT COUNT(*) as cnt FROM claims
         WHERE user_id = ? AND created_at >= datetime('now', ?)`,
      [userId, `-${periodDays} days`]
    );

    // DBS score (already stored)
    const dbsScore = user.risk_score || 70; // fallback to 70 if null

    // ---- 2️⃣  Simple heuristic risk calculation (weights can be tuned later) ----
    const loginWeight   = 0.30;   // 30% of total risk
    const claimWeight   = 0.30;   // 30% of total risk
    const dbsWeight     = 0.20;   // 20% of total risk
    const baseline      = 0.10;   // 10% – just to keep the score in 0-100 range

    const loginScore   = Math.min(100, loginFailures[0].cnt * loginWeight);
    const claimScore   = Math.min(100, (claimAmount[0].total || 0) * claimWeight);
    const dbsScoreAdj  = Math.min(100, dbsScore * dbsWeight);
    const riskScore    = Math.round(
      Math.max(0, Math.min(100, loginScore + claimScore + dbsScoreAdj + baseline * 10))
    );

    // ---- 3️⃣  Build a short risk-factor list (max 4 strings) ----
    const riskFactors = [];

    if (loginFailures[0].cnt > 3) {
      riskFactors.push('High login-failure frequency');
    }
    if (claimScore > 30) {
      riskFactors.push('Large total claim amount');
    }
    if (claimCount[0].cnt > 2) {
      riskFactors.push('Frequent claim submissions');
    }
    if (dbsScore < 40) {
      riskFactors.push('Low DBS score');
    }
    if (loginScore > 20) {
      riskFactors.push('Suspicious login behaviour');
    }

    // ---- 4️⃣  Simple recommendation engine (AI-flavoured - can be swapped for true LLM later) ----
    let recommendation = 'Review your recent activity and consider enabling 2FA on all devices.';
    if (riskFactors.length >= 2) {
      recommendation = 'Enable two-factor authentication and review recent login activity.';
    } else if (claimScore > 20) {
      recommendation = 'Review recent claim amounts and consider enabling claim-alert notifications.';
    } else if (dbsScore < 40) {
      recommendation = 'Complete the DBS assessment to uncover hidden risk factors.';
    }

    // ---- 5️⃣  Return JSON ----
    res.json({
      success: true,
      risk_score: riskScore,
      risk_factors: riskFactors,
      recommendation,
      confidence: 0.85, // static for demo – you could make this model-driven later
      period_days: periodDays
    });
  } catch (err) {
    console.error('⚠️  /behavior-analysis error:', err);
    res.status(500).json({ success: false, message: 'Analysis failed', error: err.message });
  }
});

// ==========================================
// LOCAL LLM (OLLAMA) CONFIGURATION & ANALYSIS
// ==========================================
// This allows you to point to a local Ollama instance (free, runs on your server)
// Set OLLAMA_BASE_URL in backend/.env (default: http://localhost:11434)

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

async function callOllama(systemInstruction, userMessage) {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        system: systemInstruction,
        prompt: userMessage,
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 500,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.response || '';
  } catch (err) {
    console.warn('[OLLAMA] Error:', err.message);
    throw err;
  }
}

// POST endpoint: AI-powered log analysis using local LLM
router.post('/ai-log-analysis', authMiddleware, async (req, res) => {
  try {
    const { userId, periodDays = 30 } = req.body;

    // Gather events
    const events = await db.all(
      `SELECT event_type, details, ip, created_at FROM user_events
         WHERE user_id = ? AND created_at >= datetime('now', ?)
         ORDER BY created_at DESC LIMIT 50`,
      [userId, `-${periodDays} days`]
    );

    if (events.length === 0) {
      return res.json({
        success: true,
        analysis: 'No user events found for the specified period. Please log some activity first.',
        source: 'ollama',
      });
    }

    const systemInstruction = `
You are Sambhav AI, a digital fraud protection assistant with deep knowledge of cybersecurity behavior analysis.

Analyze the following user activity logs and produce a concise security assessment:

- Provide a risk score from 0-100 (higher = riskier behavior)
- List 2-4 key risk factors found in the logs
- Give 1-2 actionable recommendations

Output JSON format:
{
  "risk_score": number,
  "risk_factors": ["string", "string"],
  "recommendation": "string"
}

Keep the response under 200 words total. Focus on login failures, claim patterns, and suspicious patterns.
`;

    const logSummary = events.map(e =>
      `${e.created_at} - ${e.event_type} (${e.ip}) - ${e.details ? JSON.parse(e.details) : ''}`
    ).join('\n');

    const aiResponse = await callOllama(systemInstruction, `User ID: ${userId}\nPeriod: last ${periodDays} days\n\nLogs:\n${logSummary}`);

    // Try to parse JSON from Ollama response
    let parsed;
    try {
      const match = aiResponse.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        parsed = {
          risk_score: 50,
          risk_factors: ['Unable to parse AI response'],
          recommendation: aiResponse.slice(0, 200),
        };
      }
    } catch {
      parsed = {
        risk_score: 50,
        risk_factors: ['Parse error'],
        recommendation: aiResponse.slice(0, 200),
      };
    }

    res.json({
      success: true,
      risk_score: parsed.risk_score || 50,
      risk_factors: parsed.risk_factors || [],
      recommendation: parsed.recommendation || 'Review your recent activity.',
      source: 'ollama',
      period_days: periodDays,
      events_analyzed: events.length,
    });
  } catch (err) {
    console.error('⚠️  /ai-log-analysis error:', err.message);
    res.status(500).json({
      success: false,
      message: 'AI log analysis failed',
      error: err.message,
      fallback: {
        risk_score: 50,
        risk_factors: ['Local LLM unavailable'],
        recommendation: 'Enable 2FA and review your account activity manually.',
      }
    });
  }
});

// ==========================================
// AI CHAT ASSISTANT
// ==========================================
router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const message = req.body?.message || 'Hello';

    const [user, dbsRes, policies, claims] = await Promise.all([
      userModel.findUserById(userId),
      dbsModel.getLatestScore(userId),
      policyModel.getPoliciesByUserId(userId),
      claimModel.getClaimsByUserId(userId)
    ]);

    const context = {
      role: user.role,
      dbsScore: dbsRes?.score || 'Not assessed',
      policyCount: policies?.length || 0,
      claimCount: claims?.length || 0,
      riskLevel: user.risk_level || 'Unknown'
    };

    const result = await aiAssistant(userId, message, context);

    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Chat error:', err);
    return res.status(500).json({ success: false, message: 'Chat failed', error: err.message });
  }
});

// ==========================================
// AI PUBLIC CHAT (no auth required)
// ==========================================
router.post('/public-chat', async (req, res) => {
  try {
    const safeMessage = String(req.body?.message || 'Hello').slice(0, 4000);

    // Trained knowledge base first — deterministic, always available.
    const matched = matchQuickQuestion(safeMessage);
    if (matched) {
      return res.json({ success: true, reply: pickVariant('anon', matched), source: "local" });
    }

    const systemInstruction = `
You are Sambhav AI, a helpful digital fraud protection assistant with deep knowledge of the platform.

Your responsibilities:
- Explain digital fraud prevention concepts
- Help users understand suspicious transactions
- Explain account security and DBS scores
- Give practical security recommendations
- Help users understand the claims process
- Guide users through policy selection
- Explain admin functions (if admin)

Response rules:
- Answer in 3-5 sentences, be concise but thorough
- Use simple, professional language
- Never claim a transaction is fraudulent without evidence
- Never request passwords, OTPs, or API keys
- Do not invent company policies or claim deadlines
- If unsure, suggest contacting support
- Reference specific platform features when relevant
`;

    const contextInfo = `
User Context:
- Role: user
- DBS Score: Not assessed
- Active Policies: 0
- Recent Claims: 0
- Risk Level: Unknown

Platform Features:
- DBS (Behavioral Digital Score): 10-question assessment for risk awareness
- Plans: Basic (UPI fraud, account takeover) / Advanced (adds phishing, expanded fraud)
- Claims: FIR-light for routine incidents, structured workflow
- Admin: Claim review, metrics, status updates with audit trail
`;

    const prompt = `${contextInfo}\n\nUser Message: ${safeMessage}\n\nProvide a helpful, contextual response.`;

    const reply = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 400,
    });

    return res.json({ success: true, reply, source: "groq" });
  } catch (err) {
    console.warn('[GROQ] Public chat error:', err.message);
    return res.json({ success: false, message: 'Chat failed', error: err.message });
  }
});

// ==========================================
// AI PREDICTIVE ANALYTICS (Admin)
// ==========================================
router.get('/predict-risk', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    // Get historical risk data for all users
    const riskHistory = await new Promise((resolve) => db.all(
      "SELECT risk_score, risk_level, created_at FROM users WHERE risk_score IS NOT NULL ORDER BY created_at",
      [],
      (err, rows) => resolve(rows || [])
    ));

    // Get claim trends
    const claimTrends = await new Promise((resolve) => db.all(
      "SELECT DATE(created_at) as date, COUNT(*) as count, SUM(amount) as total FROM claims GROUP BY DATE(created_at) ORDER BY date DESC LIMIT 90",
      [],
      (err, rows) => resolve(rows || [])
    ));

    const historicalData = riskHistory.map(r => ({
      score: r.risk_score,
      level: r.risk_level,
      date: r.created_at
    }));

    const result = await predictRiskTrends(historicalData, req.query.timeframe || '30d');

    return res.json({ success: true, ...result, claim_trends: claimTrends.slice(0, 30) });
  } catch (err) {
    console.error('Predictive analytics error:', err);
    return res.status(500).json({ success: false, message: 'Prediction failed', error: err.message });
  }
});

// ==========================================
// AI REAL-TIME FRAUD ALERT (Admin)
// ==========================================
router.get('/fraud-alerts', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    // Get high-risk claims that need attention
    const claims = await claimModel.getAllClaims();

    const alerts = claims
      .filter(c => {
        // Claims with high amount, submitted status, or from high-risk users
        return c.amount > 10000 ||
               c.status === 'submitted' ||
               c.claim_category === 'FIR_REQUIRED';
      })
      .slice(0, 20)
      .map(c => ({
        claim_id: c.id,
        user_id: c.user_id,
        amount: c.amount,
        incident_type: c.incident_type,
        status: c.status,
        created_at: c.created_at,
        risk_level: c.amount > 10000 ? 'high' : c.claim_category === 'FIR_REQUIRED' ? 'medium' : 'low',
        reason: c.amount > 10000 ? 'High value claim' :
                c.claim_category === 'FIR_REQUIRED' ? 'FIR required incident' :
                'New claim submitted'
      }));

    return res.json({ success: true, alerts, count: alerts.length });
  } catch (err) {
    console.error('Fraud alerts error:', err);
    return res.status(500).json({ success: false, message: 'Alerts failed', error: err.message });
  }
});

// ==========================================
// AI COMPREHENSIVE USER PROFILE ANALYSIS
// ==========================================
router.get('/user-profile/:userId', authMiddleware, async (req, res) => {
  try {
    const targetUserId = Number(req.params.userId);
    const requestingUserId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && targetUserId !== requestingUserId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const [user, policies, claims, dbsRes, receipts] = await Promise.all([
      userModel.findUserById(targetUserId),
      policyModel.getPoliciesByUserId(targetUserId),
      claimModel.getClaimsByUserId(targetUserId),
      dbsModel.getLatestScore(targetUserId),
      new Promise((resolve) => db.all("SELECT * FROM receipts WHERE user_id = ?", [targetUserId], (err, rows) => resolve(rows || [])))
    ]);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Run AI analysis
    const activity = {
      totalClaims: claims.length,
      dbsScore: dbsRes?.score || 70,
      totalClaimAmount: claims.reduce((sum, c) => sum + Number(c.amount || 0), 0),
      policyCount: policies.length,
      claimTypes: [...new Set(claims.map(c => c.incident_type).filter(Boolean))]
    };

    const riskAssessment = await assessRisk(targetUserId, activity);
    const policyRec = await recommendPolicy(
      { id: user.id, name: user.name, riskScore: user.risk_score, riskLevel: user.risk_level },
      activity
    );
    const insights = await generateDashboardInsights({
      id: user.id,
      name: user.name,
      role: user.role,
      ...activity,
      activeClaims: claims.filter(c => ['submitted', 'under_review'].includes(c.status)).length
    }, {});

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      },
      risk_assessment: riskAssessment,
      policy_recommendation: policyRec,
      dashboard_insights: insights,
      summary: {
        policies: policies.length,
        claims: claims.length,
        dbs_score: dbsRes?.score || 70,
        dbs_status: dbsRes?.status || 'not_assessed',
        total_claim_amount: activity.totalClaimAmount,
        receipts: receipts.length,
        risk_score: user.risk_score,
        risk_level: user.risk_level
      }
    });
  } catch (err) {
    console.error('User profile analysis error:', err);
    return res.status(500).json({ success: false, message: 'Analysis failed', error: err.message });
  }
});

// ----------------------------------------------------------------------
// Helper: compute behavior risk (used by dashboard insights)
// ----------------------------------------------------------------------
async function computeBehaviorRisk(userId, periodDays = 30) {
  try {
    const user = await db.get(
      `SELECT id, risk_score, risk_level FROM users WHERE id = ?`,
      [userId]
    );
    if (!user) return null;

    const loginFailures = await db.all(
      `SELECT COUNT(*) as cnt FROM user_events
         WHERE user_id = ? AND event_type = 'login_failed'
         AND created_at >= datetime('now', ?)`,
      [userId, `-${periodDays} days`]
    );

    const claimAmount = await db.all(
      `SELECT SUM(amount) as total FROM claims
         WHERE user_id = ? AND created_at >= datetime('now', ?)`,
      [userId, `-${periodDays} days`]
    );

    const claimCount = await db.all(
      `SELECT COUNT(*) as cnt FROM claims
         WHERE user_id = ? AND created_at >= datetime('now', ?)`,
      [userId, `-${periodDays} days`]
    );

    const dbsScore = user.risk_score || 70;

    const loginScore   = Math.min(100, loginFailures[0].cnt * 0.30);
    const claimScore   = Math.min(100, (claimAmount[0].total || 0) * 0.30);
    const dbsScoreAdj  = Math.min(100, dbsScore * 0.20);
    const riskScore    = Math.round(
      Math.max(0, Math.min(100, loginScore + claimScore + dbsScoreAdj + 1))
    );

    const riskFactors = [];
    if (loginFailures[0].cnt > 3) riskFactors.push('High login-failure frequency');
    if (claimScore > 30) riskFactors.push('Large total claim amount');
    if (claimCount[0].cnt > 2) riskFactors.push('Frequent claim submissions');
    if (dbsScore < 40) riskFactors.push('Low DBS score');
    if (loginScore > 20) riskFactors.push('Suspicious login behaviour');

    let recommendation = 'Review your recent activity and consider enabling 2FA on all devices.';
    if (riskFactors.length >= 2) {
      recommendation = 'Enable two-factor authentication and review recent login activity.';
    } else if (claimScore > 20) {
      recommendation = 'Review recent claim amounts and consider enabling claim-alert notifications.';
    } else if (dbsScore < 40) {
      recommendation = 'Complete the DBS assessment to uncover hidden risk factors.';
    }

    return {
      score: riskScore,
      risk_factors: riskFactors,
      recommendation,
      period_days: periodDays,
      source: 'local-ai',
    };
  } catch (err) {
    console.warn('computeBehaviorRisk error:', err.message);
    return {
      score: 50,
      risk_factors: ['Unable to compute behavioral risk'],
      recommendation: 'Review your recent activity manually.',
      period_days: periodDays,
      source: 'local-ai',
    };
  }
}

module.exports = router;
