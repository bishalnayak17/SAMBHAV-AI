const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

// ==========================================
// GROQ CONFIGURATION
// ==========================================
// Groq exposes an OpenAI-compatible Chat Completions API.
// Docs: https://console.groq.com/docs/openai

const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

// Ordered list of models to try. First success is cached in `workingModel`.
const MODEL_FALLBACKS = [
  GROQ_MODEL,
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "mixtral-8x7b-32768",
  "gemma2-9b-it",
].filter(Boolean);

let workingModel = null;

// ==========================================
// GROQ API CALL (single model)
// ==========================================

async function callGroqModel(
  model,
  systemInstruction,
  userMessage,
  { timeoutMs = 30000, maxOutputTokens = 1000, jsonMode = false } = {},
) {
  const url = "https://api.groq.com/openai/v1/chat/completions";

  const body = {
    model,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content: userMessage },
    ],
    temperature: 0.3,
    max_tokens: maxOutputTokens,
  };

  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const rawBody = await response.text();

  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    throw new Error(`Invalid Groq response (model=${model})`);
  }

  if (!response.ok) {
    const message = data?.error?.message || rawBody.slice(0, 300);
    const err = new Error(
      `Groq HTTP ${response.status} (model=${model}): ${message}`,
    );
    err.status = response.status;
    throw err;
  }

  const text = data?.choices?.[0]?.message?.content?.trim();

  if (!text) {
    throw new Error(`Groq returned an empty response (model=${model})`);
  }

  return text;
}

// ==========================================
// GROQ API HELPER (tries model + fallbacks)
// ==========================================

async function groqChat(systemInstruction, userMessage, options = {}) {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY missing in backend/.env");
  }

  const candidates = [];
  if (workingModel) candidates.push(workingModel);
  for (const model of MODEL_FALLBACKS) {
    if (model && !candidates.includes(model)) candidates.push(model);
  }

  let lastErr;

  for (const model of candidates) {
    try {
      const text = await callGroqModel(
        model,
        systemInstruction,
        userMessage,
        options,
      );
      workingModel = model;
      return text;
    } catch (err) {
      lastErr = err;
      const isModelNotFound =
        err.status === 404 ||
        /does not exist|model_not_found|invalid model|decommissioned/i.test(
          err.message,
        );
      // Auth / rate-limit errors are fatal — don't keep retrying.
      if (!isModelNotFound) {
        throw err;
      }
      console.warn(`[GROQ] model "${model}" not available, trying next...`);
    }
  }

  throw lastErr || new Error("No Groq model could be reached");
}

// ==========================================
// LOCAL FALLBACK FUNCTIONS
// ==========================================

function localRiskScore(snapshot = {}) {
  const claims = Number(snapshot.totalClaims || 0);
  const dbs = Number(snapshot.dbsScore ?? 70);
  const logins = Number(snapshot.loginCount || 0);
  const claimAmount = Number(snapshot.totalClaimAmount || 0);

  let score =
    20 +
    claims * 12 +
    Math.max(0, 60 - dbs) +
    Math.max(0, 5 - logins) * 3 +
    Math.min(claimAmount / 1000, 20);

  score = Math.round(Math.min(100, Math.max(0, score)));

  const level = score > 70 ? "high" : score > 40 ? "medium" : "low";

  const explanation =
    level === "high"
      ? `High exposure: ${claims} recent claim(s) with a background score of ${dbs} indicates elevated fraud exposure.`
      : level === "medium"
        ? `Moderate exposure: activity slightly above baseline (DBS ${dbs}, ${claims} claim(s)).`
        : `Low exposure: stable activity profile (DBS ${dbs}, ${claims} claim(s)).`;

  return {
    risk_score: score,
    risk_level: level,
    explanation,
    source: "local",
  };
}

function sanitizeSnapshot(snapshot = {}) {
  function safeNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  return {
    totalClaims: safeNumber(snapshot.totalClaims),
    dbsScore: safeNumber(snapshot.dbsScore, 70),
    loginCount: safeNumber(snapshot.loginCount),
    totalClaimsEver: safeNumber(snapshot.totalClaimsEver),
    totalClaimAmount: safeNumber(snapshot.totalClaimAmount),
    avgClaimAmount: safeNumber(snapshot.avgClaimAmount),
    policyCount: safeNumber(snapshot.policyCount),
    daysSinceLastClaim: safeNumber(snapshot.daysSinceLastClaim),
    claimTypes: snapshot.claimTypes || [],
    accountAgeDays: safeNumber(snapshot.accountAgeDays),
  };
}

// ==========================================
// AI RISK ASSESSMENT
// ==========================================

async function assessRisk(userId, activitySnapshot = {}) {
  const activity = sanitizeSnapshot(activitySnapshot);

  const systemInstruction = `
You are Sambhav AI, an advanced digital fraud risk analysis assistant.

Analyze the supplied aggregate activity metrics and provide a comprehensive risk assessment.

Return ONLY valid JSON in this exact format:

{
  "risk_score": 50,
  "risk_level": "medium",
  "explanation": "Short explanation under 300 chars",
  "risk_factors": ["factor1", "factor2"],
  "recommendations": ["rec1", "rec2"],
  "confidence": 0.85
}

Rules:
- risk_score must be an integer from 0 to 100.
- risk_level must be low, medium, or high.
- 0-40 means low; 41-70 means medium; 71-100 means high.
- Keep explanation under 300 characters.
- risk_factors: array of 2-4 key risk factors identified.
- recommendations: array of 2-3 actionable recommendations.
- confidence: float 0-1 indicating assessment confidence.
- Higher scores indicate higher potential fraud exposure.
- Do not invent missing information.
`;

  try {
    const prompt = `
Analyze this activity snapshot for fraud risk:

${JSON.stringify(activity, null, 2)}

Consider claim frequency, DBS behavioral score, account activity, claim amounts and types, and account tenure.
`;

    const text = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 500,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in Groq response");

    const parsed = JSON.parse(match[0]);
    const rawScore = Number(parsed.risk_score);

    if (!Number.isFinite(rawScore)) {
      throw new Error("Invalid risk score from Groq");
    }

    const score = Math.round(Math.min(100, Math.max(0, rawScore)));
    const level = score > 70 ? "high" : score > 40 ? "medium" : "low";

    return {
      risk_score: score,
      risk_level: level,
      explanation: String(parsed.explanation || "Risk assessment completed.").slice(0, 300),
      risk_factors: Array.isArray(parsed.risk_factors) ? parsed.risk_factors.slice(0, 4) : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 3) : [],
      confidence: Number(parsed.confidence) || 0.8,
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] Risk fallback:", err.message);
    const local = localRiskScore(activity);
    return {
      ...local,
      risk_factors: local.explanation.includes("High")
        ? ["High claim frequency", "Low DBS score"]
        : ["Moderate activity"],
      recommendations: ["Enable 2FA on all accounts", "Review transaction alerts"],
      confidence: 0.6,
      source: "local",
    };
  }
}

// ==========================================
// AI CBR (DBS) ANALYSIS
// ==========================================
// Evaluates behavioral answers with reasoning, not just a raw sum.

async function analyzeDBS(answers = [], context = {}) {
  const systemInstruction = `
You are Sambhav AI, a behavioral digital-safety analyst.

A user answered a 10-question Behavioral Digital Score (DBS) assessment.
Each answer has a numeric score (0-10, higher = safer behavior).

Analyze the answers and return ONLY valid JSON:

{
  "dbs_score": 70,
  "risk_level": "medium",
  "summary": "One-sentence overall assessment",
  "strengths": ["behavior they do well", "..."],
  "weaknesses": ["risky behavior to fix", "..."],
  "recommendations": ["specific action 1", "specific action 2", "specific action 3"],
  "confidence": 0.85
}

Rules:
- dbs_score: integer 0-100 (0=very risky, 100=very safe).
- risk_level: "low", "medium", or "high".
- strengths/weaknesses: 1-3 items each, grounded in the answers.
- recommendations: 2-4 concrete, actionable tips.
- Do not invent information not present in the answers.
`;

  try {
    const prompt = `
Answers (question id -> score 0-10):
${JSON.stringify(answers, null, 2)}

User Context:
${JSON.stringify(context, null, 2)}

Evaluate the user's digital-safety behavior.
`;

    const text = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 500,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in Groq response");

    const parsed = JSON.parse(match[0]);
    const rawScore = Number(parsed.dbs_score);

    if (!Number.isFinite(rawScore)) throw new Error("Invalid dbs_score from Groq");

    const score = Math.round(Math.min(100, Math.max(0, rawScore)));
    const level = score >= 60 ? "low" : score >= 40 ? "medium" : "high";

    return {
      dbs_score: score,
      risk_level: parsed.risk_level || level,
      summary: String(parsed.summary || "Assessment completed.").slice(0, 200),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.slice(0, 3) : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 4) : [],
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.7)),
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] DBS analysis fallback:", err.message);
    const total = answers.reduce((sum, a) => sum + Number(a.score || 0), 0);
    const fallbackScore = Math.round(Math.min(100, Math.max(0, (total / (answers.length * 10 || 1)) * 100)));
    return {
      dbs_score: fallbackScore,
      risk_level: fallbackScore >= 60 ? "low" : fallbackScore >= 40 ? "medium" : "high",
      summary: "Score computed locally from your answers.",
      strengths: [],
      weaknesses: [],
      recommendations: ["Enable 2FA everywhere", "Verify UPI recipients before paying"],
      confidence: 0.5,
      source: "local",
    };
  }
}

// ==========================================
// AI CLAIM ANALYSIS
// ==========================================

// Deterministic, DBS-aware local fallback. Produces different output for each
// claim based on the holder's DBS health score, claim value, incident type, and
// claim volume — so two claims never get an identical canned analysis.
function localClaimAnalysis(claimData = {}, userContext = {}) {
  const dbsScore = Number(userContext.dbsScore ?? 70);
  const amount = Number(claimData.amount || 0);
  const totalClaims = Number(userContext.totalClaims || 0);
  const incidentType = String(claimData.incident_type || "unknown");
  const claimCategory = String(claimData.claim_category || "FIR_LIGHT");

  // DBS health bands (higher DBS = safer behaviour).
  let dbsBand;
  let dbsNote;
  if (dbsScore >= 80) {
    dbsBand = "strong";
    dbsNote = `strong DBS profile (${dbsScore}/100)`;
  } else if (dbsScore >= 60) {
    dbsBand = "fair";
    dbsNote = `adequate DBS profile (${dbsScore}/100)`;
  } else if (dbsScore >= 40) {
    dbsBand = "weak";
    dbsNote = `low DBS profile (${dbsScore}/100)`;
  } else {
    dbsBand = "critical";
    dbsNote = `critical DBS profile (${dbsScore}/100)`;
  }

  // Compose fraud probability from value, DBS, and volume signals.
  let fraud_probability = 0.1;
  const red_flags = [];
  if (amount > 20000) {
    fraud_probability += 0.25;
    red_flags.push(`High-value claim of ${amount.toLocaleString("en-IN")} INR`);
  } else if (amount > 10000) {
    fraud_probability += 0.15;
    red_flags.push(`Elevated claim value of ${amount.toLocaleString("en-IN")} INR`);
  }
  if (dbsBand === "weak") {
    fraud_probability += 0.1;
    red_flags.push("Holder DBS score is low for their digital-safety posture");
  }
  if (dbsBand === "critical") {
    fraud_probability += 0.25;
    red_flags.push("Holder DBS score is in the critical range");
  }
  if (totalClaims > 2) {
    fraud_probability += 0.15;
    red_flags.push(`Repeated claim history (${totalClaims} claims on file)`);
  } else if (totalClaims > 1) {
    fraud_probability += 0.05;
    red_flags.push(`Multiple claims on file (${totalClaims})`);
  }
  if (claimCategory === "FIR_REQUIRED") {
    fraud_probability += 0.1;
    red_flags.push("Incident type is flagged as FIR-required");
  }
  fraud_probability = Math.min(0.95, Math.max(0.05, Math.round(fraud_probability * 100) / 100));

  // Map probability + value to a processing priority.
  let priority;
  if (fraud_probability >= 0.6) priority = "urgent";
  else if (fraud_probability >= 0.4) priority = "high";
  else if (fraud_probability >= 0.25) priority = "standard";
  else priority = "low";

  // Recommended action driven by the same signals.
  let recommended_action;
  if (fraud_probability >= 0.6) recommended_action = "investigate";
  else if (fraud_probability >= 0.4) recommended_action = "investigate";
  else if (dbsBand === "critical") recommended_action = "escalate";
  else recommended_action = "approve";

  const coverage_valid = dbsBand !== "critical" && fraud_probability < 0.6;

  const investigation_steps = [];
  investigation_steps.push("Verify UPI transaction details and recipient identity");
  if (dbsBand === "weak" || dbsBand === "critical") {
    investigation_steps.push(`Review holder DBS (${dbsScore}/100) and recent behavioural flags`);
  }
  if (amount > 10000) {
    investigation_steps.push("Confirm supporting documents and cross-check with bank statements");
  }
  if (totalClaims > 1) {
    investigation_steps.push("Compare against the holder's prior claim history for duplication");
  }

  let summary;
  if (recommended_action === "approve") {
    summary = `Routine ${incidentType.replace(/_/g, " ")} claim with a ${dbsNote}; holder profile supports standard processing.`;
  } else if (recommended_action === "investigate") {
    summary = `${dbsNote} combined with ${red_flags.length ? red_flags[0].toLowerCase() : "multiple signals"} warrants a deeper review before disbursement.`;
  } else {
    summary = `Elevated risk: ${dbsNote} with ${red_flags.length ? `${red_flags.length} signal${red_flags.length > 1 ? "s" : ""} flagged` : "critical indicators"}. Escalate for enhanced due diligence.`;
  }

  return {
    fraud_probability,
    priority,
    coverage_valid,
    investigation_steps: investigation_steps.slice(0, 4),
    red_flags,
    recommended_action,
    confidence: Math.min(0.9, 0.5 + (dbsBand === "strong" ? 0.2 : 0) + (fraud_probability > 0.5 ? 0.2 : 0.1)),
    summary: summary.slice(0, 200),
    dbs_score: dbsScore,
    dbs_band: dbsBand,
    source: "local",
  };
}

async function analyzeClaim(claimData, userContext = {}) {
  const systemInstruction = `
You are Sambhav AI, an expert claims analyst for digital fraud protection.

Analyze the claim data and user context to provide fraud probability, recommended investigation steps, coverage validation, and processing priority.

Return ONLY valid JSON:

{
  "fraud_probability": 0.35,
  "priority": "standard",
  "coverage_valid": true,
  "investigation_steps": ["step1", "step2"],
  "red_flags": ["flag1", "flag2"],
  "recommended_action": "approve",
  "confidence": 0.82,
  "summary": "Brief analysis summary"
}

Rules:
- fraud_probability: 0.0 to 1.0
- priority: "low", "standard", "high", "urgent"
- coverage_valid: boolean
- investigation_steps: array of 2-4 specific steps
- red_flags: array of suspicious indicators (empty if none)
- recommended_action: "approve", "investigate", "reject", "escalate"
- confidence: 0.0 to 1.0
- summary: under 200 characters
`;

  try {
    const prompt = `
Claim Data:
${JSON.stringify(claimData, null, 2)}

User Context:
${JSON.stringify(userContext, null, 2)}

Analyze for fraud indicators, coverage validity, and recommended processing.
`;

    const text = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 500,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in response");

    const parsed = JSON.parse(match[0]);

    return {
      fraud_probability: Math.min(1, Math.max(0, Number(parsed.fraud_probability) || 0.3)),
      priority: parsed.priority || "standard",
      coverage_valid: Boolean(parsed.coverage_valid),
      investigation_steps: Array.isArray(parsed.investigation_steps) ? parsed.investigation_steps : [],
      red_flags: Array.isArray(parsed.red_flags) ? parsed.red_flags : [],
      recommended_action: parsed.recommended_action || "investigate",
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.7)),
      summary: String(parsed.summary || "Analysis completed").slice(0, 200),
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] Claim analysis fallback:", err.message);
    return localClaimAnalysis(claimData, userContext);
  }
}

// ==========================================
// AI POLICY RECOMMENDATION
// ==========================================
// Core concept: DBS-first pricing
// - Low DBS score (high risk) → Advanced plan (₹999/year, high premium)
// - High DBS score (low risk) → Basic plan (₹499/year, low premium)

async function recommendPolicy(userProfile, userActivity = {}) {
  const dbsScore = userActivity.dbsScore || userProfile.riskScore || 70;
  const totalClaims = userActivity.totalClaims || 0;
  const policyCount = userActivity.policyCount || 0;

  const recommendedPlan = dbsScore < 60 ? "advanced" : "basic";
  const riskAlignment = dbsScore < 60 ? "high" : dbsScore < 80 ? "medium" : "low";

  const coverage_gaps = dbsScore < 60
    ? ["Phishing protection", "Expanded fraud coverage"]
    : dbsScore < 80
      ? ["Phishing protection"]
      : [];

  const estimated_annual_savings = dbsScore >= 60 ? 500 : 0;

  return {
    recommended_plan: recommendedPlan,
    confidence: 0.85,
    reasoning: `Your DBS score of ${dbsScore} indicates ${riskAlignment} risk level. ` +
      (dbsScore < 60
        ? "Given your higher risk profile, we recommend the Advanced plan with comprehensive phishing and fraud coverage."
        : dbsScore < 80
          ? "Your moderate risk profile benefits from Basic plan coverage with optional phishing protection."
          : "Your low risk profile is well-suited for the Basic plan covering UPI fraud and account takeover."),
    coverage_gaps: coverage_gaps,
    estimated_annual_savings: estimated_annual_savings,
    risk_alignment: riskAlignment,
    additional_suggestions: dbsScore < 60
      ? ["Enable 2FA on all accounts", "Verify UPI recipients before sending"]
      : dbsScore < 80
        ? ["Enable 2FA on all accounts"]
        : ["Retake DBS assessment periodically", "Monitor account activity"],
    source: "local",
    dbsScore,
    riskLevel: riskAlignment,
  };
}

// ==========================================
// AI FRAUD DETECTION
// ==========================================

async function detectFraudPatterns(claimsData, userBehavior = {}) {
  const systemInstruction = `
You are Sambhav AI, a fraud pattern detection specialist.

Analyze claims data and user behavior for suspicious patterns.

Return ONLY valid JSON:

{
  "patterns_detected": ["pattern1", "pattern2"],
  "anomaly_score": 0.45,
  "suspicious_claims": [claim_id1, claim_id2],
  "recommendations": ["rec1", "rec2"],
  "risk_trend": "increasing",
  "confidence": 0.78
}

Rules:
- patterns_detected: array of detected fraud patterns
- anomaly_score: 0.0 to 1.0
- suspicious_claims: array of claim IDs that need review
- recommendations: array of 2-3 actions
- risk_trend: "increasing", "stable", "decreasing"
- confidence: 0.0 to 1.0
`;

  try {
    const prompt = `
Claims Data (last 10):
${JSON.stringify((claimsData || []).slice(0, 10), null, 2)}

User Behavior:
${JSON.stringify(userBehavior, null, 2)}

Detect fraud patterns, anomalies, and suspicious claims.
`;

    const text = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 500,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in response");

    const parsed = JSON.parse(match[0]);

    return {
      patterns_detected: Array.isArray(parsed.patterns_detected) ? parsed.patterns_detected : [],
      anomaly_score: Math.min(1, Math.max(0, Number(parsed.anomaly_score) || 0.3)),
      suspicious_claims: Array.isArray(parsed.suspicious_claims) ? parsed.suspicious_claims : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      risk_trend: parsed.risk_trend || "stable",
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.6)),
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] Fraud detection fallback:", err.message);
    return {
      patterns_detected: [],
      anomaly_score: 0.2,
      suspicious_claims: [],
      recommendations: ["Monitor claim frequency", "Verify large claims"],
      risk_trend: "stable",
      confidence: 0.4,
      source: "local",
    };
  }
}

// ==========================================
// AI DASHBOARD INSIGHTS
// ==========================================

async function generateDashboardInsights(userData, metrics = {}) {
  const systemInstruction = `
You are Sambhav AI, a personal digital protection advisor.

Generate personalized insights for the user's dashboard based on their data.

Return ONLY valid JSON:

{
  "insights": [
    {
      "type": "info",
      "title": "Insight Title",
      "message": "Detailed message",
      "action": "optional action text",
      "action_url": "optional route"
    }
  ],
  "health_score": 75,
  "priority_actions": ["action1", "action2"],
  "trend": "improving"
}

Rules:
- insights: array of 2-4 insight objects
- type: "info", "warning", "success", "alert"
- health_score: 0-100 overall protection health
- priority_actions: 2-3 immediate actions user should take
- trend: "improving", "stable", "declining"
`;

  try {
    const prompt = `
User Data:
${JSON.stringify(userData, null, 2)}

System Metrics:
${JSON.stringify(metrics, null, 2)}

Generate personalized dashboard insights.
`;

    const text = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 600,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in response");

    const parsed = JSON.parse(match[0]);

    return {
      insights: Array.isArray(parsed.insights) ? parsed.insights : [],
      health_score: Math.min(100, Math.max(0, Number(parsed.health_score) || 70)),
      priority_actions: Array.isArray(parsed.priority_actions) ? parsed.priority_actions : [],
      trend: parsed.trend || "stable",
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] Dashboard insights fallback:", err.message);
    return {
      insights: [
        { type: "info", title: "DBS Assessment", message: "Take your DBS test to update your risk profile", action: "Take Test", action_url: "/dbs-test" },
        { type: "info", title: "Policy Review", message: "Review your active policies for coverage gaps", action: "View Policies", action_url: "/policies" },
      ],
      health_score: 70,
      priority_actions: ["Complete DBS assessment", "Review policy coverage"],
      trend: "stable",
      source: "local",
    };
  }
}

// ==========================================
// TRAINED KNOWLEDGE BASE (quick questions)
// ==========================================
// Each question has multiple phrasings so a repeated question never gets the
// exact same answer twice. Answers are grounded in the actual platform logic
// (DBS scoring in dbsController, plan pricing, FIR-light claim categories).

const QUICK_QUESTION_KB = [
  {
    id: "greetings",
    keywords: ["hi", "hello", "hii", "hey"],
    variants: [
      "Hello! I'm Sambhav AI, your digital fraud protection assistant. How can I help you stay safe online today?",
      "Hi there! Sambhav AI at your service. What can I help you with?",
      "Hello! Whether you have questions about your DBS score, policies, or claims, I'm here to help.",
      "Good morning! I'm Sambhav AI, your digital fraud protection assistant. How can I help you today?",
      "Hi there! Sambhav AI is here to help with any admin panel questions you have.",
      "Hello! I'm Sambhav AI, ready to assist with your admin panel tasks and questions."
    ],
  },
  {
    id: "analyze_my_risk",
    keywords: ["analyze my risk", "risk score", "check my risk"],
    variants: [
      "To analyze your risk, I look at your recent claim activity, your DBS behavior score, and your account login patterns. If you're seeing a 'Local' risk assessment, it means we're calculating it based on your activity data here on the platform. To get a more personalized assessment, ensure you've completed your DBS test and your policy details are up-to-date.",
      "Analyzing your risk involves checking your DBS behavioral score against your recent claims and login behavior. If you want a deeper look, try running the risk assessment from your dashboard, which compares your patterns against our broader platform security metrics.",
      "I'm analyzing your risk by weighing your DBS assessment score, recent claims, and overall login patterns. A low risk score means your habits are aligned with safe digital practices — I'm here to help you keep that score as high as possible!"
    ],
  },
  {
    id: "dbs_scoring",
    keywords: ["dbs", "behavioral digital score", "how does dbs", "dbs scoring", "dbs score work"],
    variants: [
      "Great question. DBS — our Behavioral Digital Score — is basically a digital safety checkup. You answer a quick set of questions about your online habits, each answer adds or subtracts points, and we scale the result to a 0–100 score. Higher means safer habits, and it's grouped into low, medium, and high risk bands so you know where you stand.",
      "Think of DBS as a fitness tracker for your online security. Your answers to the assessment carry points, and the total becomes a 0–100 risk score. The higher the score, the safer your habits — and low/medium/high bands make it easy to read at a glance.",
      "DBS scoring works by turning your answers to the safety assessment into a single 0–100 number. Each answer nudges the score up or down depending on how safe the behavior is, and the final result places you in a low, medium, or high protection level.",
    ],
  },
  {
    id: "policy_coverage",
    keywords: ["covered", "coverage", "my policy", "policy include", "what does my plan", "what is covered"],
    variants: [
      "Your policy covers the essentials — protection against UPI fraud and account takeover. That's the foundation. If you want extra layers like phishing protection and expanded fraud cover, the advanced plan bundles those in for more complete peace of mind.",
      "Right now your plan focuses on the core threats: unauthorized UPI transactions and account takeovers. The advanced tier builds on that by adding phishing protection and broader fraud coverage, so you're covered across more scenarios.",
      "The base protection is built around UPI fraud and account takeover — the most common digital risks. For phishing and a wider fraud net, the advanced plan is the upgrade that adds those safeguards on top.",
    ],
  },
  {
    id: "file_claim",
    keywords: ["file a claim", "how do i claim", "start a claim", "raise a claim", "submit a claim", "file claim"],
    variants: [
      "Filing a claim is straightforward — head to the claims section in your dashboard and follow the guided steps. Routine incidents go through our FIR-light process for a quick turnaround, while bigger cases like account takeover may ask for a few extra details.",
      "To get started, open the claims area from your dashboard and walk through the prompts. Most everyday issues are handled via the FIR-light flow, and more serious cases (like account takeover) simply need a bit more information from you.",
      "Just jump into the claims section of your dashboard and follow the on-screen flow. Simpler incidents use the fast FIR-light path; account takeovers and similar cases will ask for additional details so we can handle them properly.",
    ],
  },
  {
    id: "fir_light",
    keywords: ["fir-light", "fir light", "firlight", "fir-light process"],
    variants: [
      "FIR-light is our streamlined claim path for everyday digital incidents. It's designed to skip the heavy paperwork so routine issues — like a suspicious transaction you didn't authorize — get resolved fast.",
      "The FIR-light process is the quick lane for common claims. Think of it as the low-friction route for daily incidents such as unauthorized transactions, with minimal steps required on your end.",
      "FIR-light keeps things simple for routine claims. Instead of a long, formal process, it's a short guided flow aimed at getting you help quickly for common incidents like unexpected charges.",
    ],
  },
  {
    id: "improve_risk",
    keywords: ["improve my risk", "lower my risk", "reduce risk", "better score", "improve my score", "improve risk score", "raise my score"],
    variants: [
      "To nudge your risk score in the right direction, lean on the basics: turn on 2FA everywhere, double-check UPI recipients before you hit send, and review your account activity regularly. Those small habits add up to a noticeably safer profile.",
      "Improving your score is mostly about consistent habits. Enable two-factor authentication on your accounts, verify who you're paying before sending UPI transfers, and keep an eye on your transaction history. Do those and your safety score tends to climb.",
      "Small, steady actions move your score the most. Bring in 2FA across your accounts, be careful verifying UPI recipients before paying, and check your activity often for anything unusual. Retake the DBS assessment now and then to see the progress.",
    ],
  },
  {
    id: "admin_greetings",
    keywords: ["good morning", "good afternoon", "good evening", "greetings admin"],
    variants: [
      "Good morning! I'm Sambhav AI, your admin panel assistant. I can help you check pending claims, view user risk levels, and monitor fraud alerts. What would you like to know?",
      "Good afternoon! Sambhav AI at your service for admin tasks. Ask me about pending claims, user activity, or platform risk metrics.",
      "Good evening! I'm here to help with your admin panel needs — pending claims, fraud alerts, user risk profiles, and more.",
    ],
  },
  {
    id: "admin_pending_claims",
    keywords: ["how many claims pending", "pending claims count", "how many claims are pending"],
    variants: [
      "I can fetch real-time pending claims data from the admin claims endpoint. Let me check for you.",
    ],
    realtime: "pending_claims",
  },
  {
    id: "admin_total_claims",
    keywords: ["how many total claims", "total claims count", "number of claims"],
    variants: [
      "I can retrieve the total claims count from the platform records.",
    ],
    realtime: "total_claims",
  },
  {
    id: "admin_hi_hello",
    keywords: ["hi", "hello", "hii", "hey"],
    variants: [
      "Hello! I'm Sambhav AI, your admin assistant. How can I help you with claims, users, or risk monitoring today?",
      "Hi there! Sambhav AI at your service for the admin panel.",
    ],
  },
];

// Track how many times each user has asked each trained question so we can
// rotate through variants (no identical answer twice in a row).
const questionHistory = new Map(); // userId -> { questionId -> count }

function normalize(text) {
  return String(text || "").toLowerCase().trim();
}

function matchQuickQuestion(message) {
  const text = normalize(message);
  if (!text) return null;

  // Prefer the KB entry with the longest matching keyword.
  let best = null;
  let bestLen = 0;
  for (const entry of QUICK_QUESTION_KB) {
    for (const kw of entry.keywords) {
      if (text.includes(kw) && kw.length > bestLen) {
        best = entry;
        bestLen = kw.length;
      }
    }
  }
  return best;
}

function pickVariant(userId, entry) {
  const key = String(userId || "anon");
  if (!questionHistory.has(key)) questionHistory.set(key, {});
  const hist = questionHistory.get(key);
  const count = hist[entry.id] || 0;
  const variant = entry.variants[count % entry.variants.length];
  hist[entry.id] = count + 1;
  return variant;
}

// ==========================================
// AI CHAT ASSISTANT
// ==========================================

async function aiAssistant(userId, message, context = {}) {
  // 1) Trained knowledge base first — deterministic, always available, varied.
  const matched = matchQuickQuestion(message);
  if (matched) {
    // Handle realtime queries for admin dashboard data
    if (matched.realtime) {
      const realtimeReply = await handleRealtimeQuery(matched.realtime, userId);
      return {
        reply: realtimeReply,
        source: "realtime",
      };
    }
    return {
      reply: pickVariant(userId, matched),
      source: "local",
    };
  }

  // 2) Fall back to Groq for free-form questions.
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

  try {
    const contextInfo = `
User Context:
- Role: ${context.role || "user"}
- DBS Score: ${context.dbsScore || "Not assessed"}
- Active Policies: ${context.policyCount || 0}
- Recent Claims: ${context.claimCount || 0}
- Risk Level: ${context.riskLevel || "Unknown"}

Platform Features:
- DBS (Behavioral Digital Score): 10-question assessment for risk awareness
- Plans: Basic (UPI fraud, account takeover) / Advanced (adds phishing, expanded fraud)
- Claims: FIR-light for routine incidents, structured workflow
- Admin: Claim review, metrics, status updates with audit trail
`;

    const safeMessage = String(message || "Hello").slice(0, 4000);

    const prompt = `${contextInfo}\n\nUser Message: ${safeMessage}\n\nProvide a helpful, contextual response.`;

    const reply = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 400,
    });

    return {
      reply,
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] Chat fallback:", err.message);
    return {
      reply:
        "I'm running in offline mode right now. " +
        "For immediate help: enable 2FA on all accounts, verify UPI recipients before sending, " +
        "and report suspicious transactions through the platform's claim system. " +
        "Your DBS score and policy coverage are key to protection.",
      source: "local",
    };
  }
}

// ==========================================
// AI PREDICTIVE ANALYTICS
// ==========================================

async function predictRiskTrends(historicalData, timeframe = "30d") {
  const systemInstruction = `
You are Sambhav AI, a predictive risk analytics engine.

Analyze historical data to predict risk trends.

Return ONLY valid JSON:

{
  "predicted_risk_score": 55,
  "trend_direction": "increasing",
  "key_drivers": ["driver1", "driver2"],
  "risk_forecast": [
    {"period": "week_1", "score": 52},
    {"period": "week_2", "score": 54},
    {"period": "week_3", "score": 56},
    {"period": "week_4", "score": 58}
  ],
  "confidence": 0.72,
  "alert_threshold_breach": false
}

Rules:
- predicted_risk_score: 0-100
- trend_direction: "increasing", "stable", "decreasing"
- key_drivers: array of 2-3 factors
- risk_forecast: array of 4 weekly predictions
- confidence: 0.0-1.0
- alert_threshold_breach: boolean (if score > 70 predicted)
`;

  try {
    const prompt = `
Historical Risk Data (last 90 days):
${JSON.stringify((historicalData || []).slice(-30), null, 2)}

Timeframe: ${timeframe}

Predict risk trend and provide forecast.
`;

    const text = await groqChat(systemInstruction, prompt, {
      timeoutMs: 30000,
      maxOutputTokens: 500,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in response");

    const parsed = JSON.parse(match[0]);

    return {
      predicted_risk_score: Math.min(100, Math.max(0, Number(parsed.predicted_risk_score) || 50)),
      trend_direction: parsed.trend_direction || "stable",
      key_drivers: Array.isArray(parsed.key_drivers) ? parsed.key_drivers : [],
      risk_forecast: Array.isArray(parsed.risk_forecast) ? parsed.risk_forecast : [],
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.6)),
      alert_threshold_breach: Boolean(parsed.alert_threshold_breach),
      source: "groq",
    };
  } catch (err) {
    console.warn("[GROQ] Predictive analytics fallback:", err.message);
    return {
      predicted_risk_score: 50,
      trend_direction: "stable",
      key_drivers: ["Insufficient data"],
      risk_forecast: [
        { period: "week_1", score: 50 },
        { period: "week_2", score: 50 },
        { period: "week_3", score: 50 },
        { period: "week_4", score: 50 },
      ],
      confidence: 0.3,
      alert_threshold_breach: false,
      source: "local",
    };
  }
}

module.exports = {
  assessRisk,
  analyzeDBS,
  analyzeClaim,
  recommendPolicy,
  detectFraudPatterns,
  generateDashboardInsights,
  aiAssistant,
  predictRiskTrends,
  groqChat,
  localRiskScore,
  matchQuickQuestion, // exported for testing
  pickVariant, // exported for routes
};
