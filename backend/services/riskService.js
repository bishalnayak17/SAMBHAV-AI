const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ==========================================
// GEMINI CONFIGURATION
// ==========================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";

const MODEL_FALLBACKS = ["gemini-1.5-flash", "gemini-1.5-pro"];

let workingModel = null;

// ==========================================
// GEMINI API CALL (single model)
// ==========================================

async function callGeminiModel(
  model,
  systemInstruction,
  userMessage,
  { timeoutMs = 20000, maxOutputTokens = 300, jsonMode = false } = {},
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const generationConfig = {
    temperature: 0.2,
    maxOutputTokens,
  };

  if (jsonMode) {
    generationConfig.responseMimeType = "application/json";
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userMessage }],
        },
      ],
      generationConfig,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const rawBody = await response.text();

  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    throw new Error(`Invalid Gemini response (model=${model})`);
  }

  if (!response.ok) {
    const message = data?.error?.message || rawBody.slice(0, 300);
    const err = new Error(
      `Gemini HTTP ${response.status} (model=${model}): ${message}`,
    );
    err.status = response.status;
    throw err;
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error(`Gemini returned an empty response (model=${model})`);
  }

  return text;
}

// ==========================================
// GEMINI API HELPER (tries model + fallbacks)
// ==========================================

async function geminiChat(systemInstruction, userMessage, options = {}) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing in backend/.env");
  }

  // Build the ordered candidate list (working model first if known).
  const candidates = [];
  if (workingModel) candidates.push(workingModel);
  for (const model of MODEL_FALLBACKS) {
    if (model && !candidates.includes(model)) candidates.push(model);
  }

  let lastErr;

  for (const model of candidates) {
    try {
      const text = await callGeminiModel(
        model,
        systemInstruction,
        userMessage,
        options,
      );
      workingModel = model; // remember the winner
      return text;
    } catch (err) {
      lastErr = err;
      const isModelNotFound =
        err.status === 404 ||
        /not found|is not found|models\//i.test(err.message);
      if (!isModelNotFound) {
        // A real error (bad key, quota, network) — stop and surface it.
        throw err;
      }
      // Otherwise try the next model name.
      console.warn(`[GEMINI] model "${model}" not available, trying next...`);
    }
  }

  throw lastErr || new Error("No Gemini model could be reached");
}

// ==========================================
// LOCAL RISK SCORING FALLBACK
// ==========================================

function localRiskScore(snapshot = {}) {
  const claims = Number(snapshot.totalClaims || 0);
  const dbs = Number(snapshot.dbsScore ?? 70);
  const logins = Number(snapshot.loginCount || 0);

  let score =
    20 + claims * 12 + Math.max(0, 60 - dbs) + Math.max(0, 5 - logins) * 3;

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
  };
}

// ==========================================
// SAFE ACTIVITY SNAPSHOT
// ==========================================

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
  };
}

// ==========================================
// AI RISK ASSESSMENT
// ==========================================

async function assessRisk(userId, activitySnapshot = {}) {
  const activity = sanitizeSnapshot(activitySnapshot);

  const systemInstruction = `
You are Sambhav AI, a digital fraud risk analysis assistant.

Analyze the supplied aggregate activity metrics.

Return ONLY valid JSON in this exact format:

{
  "risk_score": 50,
  "risk_level": "medium",
  "explanation": "Short explanation"
}

Rules:
- risk_score must be an integer from 0 to 100.
- risk_level must be low, medium, or high.
- 0-40 means low.
- 41-70 means medium.
- 71-100 means high.
- Keep explanation under 250 characters.
- Do not invent missing information.
- Higher scores indicate higher potential fraud exposure.
`;

  try {
    const prompt = `
Analyze this activity snapshot:

${JSON.stringify(activity, null, 2)}
`;

    const text = await geminiChat(systemInstruction, prompt, {
      timeoutMs: 20000,
      maxOutputTokens: 250,
      jsonMode: true,
    });

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("No JSON in Gemini response");
    }

    const parsed = JSON.parse(match[0]);
    const rawScore = Number(parsed.risk_score);

    if (!Number.isFinite(rawScore)) {
      throw new Error("Invalid risk score from Gemini");
    }

    const score = Math.round(Math.min(100, Math.max(0, rawScore)));
    const level = score > 70 ? "high" : score > 40 ? "medium" : "low";

    return {
      risk_score: score,
      risk_level: level,
      explanation: String(
        parsed.explanation || "Risk assessment completed.",
      ).slice(0, 250),
      source: "gemini",
    };
  } catch (err) {
    console.warn("[GEMINI] Risk fallback:", err.message);
    return {
      ...localRiskScore(activity),
      source: "local",
    };
  }
}

// ==========================================
// AI CHAT ASSISTANT
// ==========================================

async function aiAssistant(userId, message) {
  const systemInstruction = `
You are Sambhav AI, a helpful digital fraud protection assistant.

Your responsibilities:
- Explain digital fraud prevention.
- Help users understand suspicious transactions.
- Explain account security and DBS scores.
- Give practical security recommendations.
- Help users understand the claims process.

Response rules:
- Answer in 2-4 sentences.
- Use simple, professional language.
- Never claim that a transaction is fraudulent without evidence.
- Never request passwords, OTPs, or API keys.
- Do not invent company policies or claim deadlines.
`;

  try {
    const safeMessage = String(message || "Hello").slice(0, 4000);

    const reply = await geminiChat(systemInstruction, safeMessage, {
      timeoutMs: 20000,
      maxOutputTokens: 220,
    });

    return {
      reply,
      source: "gemini",
    };
  } catch (err) {
    console.warn("[GEMINI] Chat fallback:", err.message);
    return {
      reply:
        "I'm running in offline mode right now. " +
        "Keep your passwords unique, enable two-factor authentication, " +
        "and report suspicious transactions through the appropriate " +
        "official support channel.",
      source: "local",
    };
  }
}

// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
  assessRisk,
  aiAssistant,
  geminiChat,
  localRiskScore,
};
