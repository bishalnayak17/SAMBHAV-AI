const claimModel = require("../models/claimModel");
const policyModel = require("../models/policyModel");
const userModel = require("../models/userModel");
const dbsModel = require("../models/dbsModel");
const PLAN_MODULES = require("../utils/planModules");
const CLAIM_CATEGORIES = require("../utils/claimCategories");
const { updateRiskInDb } = require("../services/dbService");
const { assessRisk, analyzeClaim } = require("../services/aiService");

exports.createClaim = async (req, res) => {
  try {
    const { policyId, incidentType, description, amount } = req.body;

    const claimCategory = CLAIM_CATEGORIES[incidentType] || "FIR_REQUIRED";

    if (!policyId || !incidentType || !amount || !description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const policy = await policyModel.getPolicyById(policyId);

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: "Policy not found",
      });
    }
    if (policy.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized policy access",
      });
    }

    const allowedModules = PLAN_MODULES[policy.plan_name]?.modules;

    if (!Array.isArray(allowedModules) || allowedModules.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or Unsupported Plan",
      });
    }

    if (!allowedModules.includes(incidentType)) {
      return res.status(400).json({
        success: false,
        message: "Incident not covered in this plan",
      });
    }

    const claim = await claimModel.createClaim(
      policyId,
      req.user.id,
      incidentType,
      description,
      amount,
      claimCategory,
    );

    // AI-powered claim analysis
    let aiAnalysis = null;
    try {
      const [user, dbsRes, policies, claims] = await Promise.all([
        userModel.findUserById(req.user.id),
        dbsModel.getLatestScore(req.user.id),
        policyModel.getPoliciesByUserId(req.user.id),
        claimModel.getClaimsByUserId(req.user.id)
      ]);

      const userContext = {
        dbsScore: dbsRes?.score || 70,
        policyCount: policies?.length || 0,
        totalClaims: claims?.length || 0,
        riskLevel: user?.risk_level || 'unknown'
      };

      aiAnalysis = await analyzeClaim(claim, userContext);
    } catch (aiErr) {
      console.warn('[AI] Claim analysis failed:', aiErr.message);
    }

    // Add AI risk assessment after claim creation
    if (req.user.id) {
      try {
        const [claims, dbsRes, policies] = await Promise.all([
          claimModel.getClaimsByUserId(req.user.id),
          dbsModel.getLatestScore(req.user.id),
          policyModel.getPoliciesByUserId(req.user.id)
        ]);

        const { risk_score, risk_level, explanation } = await assessRisk(req.user.id, {
          totalClaims: claims?.length || 0,
          dbsScore: dbsRes?.score || 70,
          loginCount: 12,
          totalClaimsEver: claims?.length || 0,
          totalClaimAmount: claims?.reduce((sum, c) => sum + Number(c.amount || 0), 0) || 0,
          policyCount: policies?.length || 0
        });

        await updateRiskInDb(req.user.id, {
          risk_score: risk_score,
          risk_level: risk_level,
        });
      } catch (riskErr) {
        console.warn('[AI] Risk assessment failed:', riskErr.message);
      }
    }

    res.json({
      success: true,
      data: claim,
      ai_analysis: aiAnalysis
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to create claim",
    });
  }
};
