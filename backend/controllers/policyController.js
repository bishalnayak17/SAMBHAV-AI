const policyModel = require("../models/policyModel");
const receiptModel = require("../models/receiptModel");
const userModel = require("../models/userModel");
const dbsModel = require("../models/dbsModel");
const claimModel = require("../models/claimModel");
const { recommendPolicy } = require("../services/aiService");

// Premium varies by DBS risk level (core concept: DBS-first pricing)
// Low DBS score = high risk = higher premium (₹999)
// High DBS score = low risk = lower premium (₹499)
const premiumForDbs = (score) => {
  const s = Number(score) || 70;
  if (s < 60) return 999;
  if (s < 80) return 699;
  return 499;
};

exports.createPolicy = async (req, res) => {
  try {
    const { planName, endDate } = req.body;

    if (!planName || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Plan name and end date required",
      });
    }

    const allowedPlans = ["basic", "advanced"];
    if (!allowedPlans.includes(planName)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Plan Selected",
      });
    }

    // Fetch user context + DBS score first (non-fatal if AI part fails)
    let aiRecommendation = null;
    let dbsScore = 70;

    try {
      const [user, latestDbs, claims, policies] = await Promise.all([
        userModel.findUserById(req.user.id),
        dbsModel.getLatestScore(req.user.id),
        claimModel.getClaimsByUserId(req.user.id),
        policyModel.getPoliciesByUserId(req.user.id),
      ]);

      dbsScore = Number(latestDbs?.score) || 70;

      const userProfile = {
        id: user?.id,
        name: user?.name,
        email: user?.email,
        role: user?.role,
        riskScore: user?.risk_score,
        riskLevel: user?.risk_level,
      };

      const userActivity = {
        dbsScore,
        totalClaims: claims?.length || 0,
        claimTypes: [...new Set((claims || []).map((c) => c.incident_type).filter(Boolean))],
        policyCount: policies?.length || 0,
        totalClaimAmount: (claims || []).reduce((sum, c) => sum + Number(c.amount || 0), 0),
      };

      aiRecommendation = await recommendPolicy(userProfile, userActivity);
    } catch (aiErr) {
      console.warn("[AI] Policy recommendation failed:", aiErr.message);
    }

    const premiumAmount = premiumForDbs(dbsScore);

    // 1) Create the policy
    const policy = await policyModel.createPolicy(req.user.id, planName, endDate);

    // 2) Create the linked receipt
    const receiptNumber = "RCPT-" + new Date().getFullYear() + "-" + Date.now();
    try {
      await receiptModel.createReceipt(
        receiptNumber,
        req.user.id,
        policy.id,
        planName,
        premiumAmount,
      );
    } catch (receiptErr) {
      console.error("Receipt creation failed:", receiptErr);
      return res.status(500).json({
        success: false,
        message: "Failed to create policy receipt. Please try again.",
      });
    }

    res.json({
      success: true,
      data: policy,
      ai_recommendation: aiRecommendation,
      premium_amount: premiumAmount,
      dbs_score: dbsScore,
    });
  } catch (error) {
    console.error("Policy creation error:", error);
    res.status(500).json({
      success: false,
      message:
        "Failed to create policy: " +
        (error?.message || error?.toString() || "Unknown error"),
    });
  }
};
