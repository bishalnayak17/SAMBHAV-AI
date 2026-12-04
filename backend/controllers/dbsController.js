const dbsModel = require("../models/dbsModel");
const userModel = require("../models/userModel");
const claimModel = require("../models/claimModel");
const policyModel = require("../models/policyModel");
const { updateRiskInDb } = require("../services/dbService");
const { analyzeDBS } = require("../services/aiService");

exports.submitDBS = async (req, res) => {
  try {
    const userId = req.user.id;
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers are required",
      });
    }

    // Check 30-day cooldown for returning DBS test takers
    const latestScore = await dbsModel.getLatestScore(userId);
    if (latestScore) {
      const latestCreatedAt = new Date(latestScore.created_at);
      const now = new Date();
      const diffDays = (now - latestCreatedAt) / (1000 * 60 * 60 * 24);

      if (diffDays < 30) {
        const daysRemaining = Math.ceil(30 - diffDays);
        return res.status(403).json({
          success: false,
          message: `You have already taken the DBS test. Please wait ${daysRemaining} more day(s) before retaking.`
        });
      }
    }

    let totalScore = 0;

    answers.forEach((a) => {
      totalScore += Number(a.score || 0);
    });

    if (totalScore > 100) totalScore = 100;
    if (totalScore < 0) totalScore = 0;

    // Risk level based on DBS score for policy recommendation
    const riskLevelFromDBS = totalScore < 40 ? "high" : totalScore < 70 ? "medium" : "low";

    // AI-powered DBS analysis with behavioral insights
    let dbsAssessment = { dbs_score: totalScore, risk_level: riskLevelFromDBS, summary: "DBS assessment completed", strengths: [], weaknesses: [], recommendations: [] };
    try {
      const [claims, policies] = await Promise.all([
        claimModel.getClaimsByUserId(userId),
        policyModel.getPoliciesByUserId(userId)
      ]);

      const { dbs_score, risk_level, summary, strengths, weaknesses, recommendations, confidence } = await analyzeDBS(answers, {
        totalClaims: claims?.length || 0,
        dbsScore: totalScore,
        loginCount: 12,
        totalClaimsEver: claims?.length || 0,
        totalClaimAmount: claims?.reduce((sum, c) => sum + Number(c.amount || 0), 0) || 0,
        policyCount: policies?.length || 0
      });

      dbsAssessment = {
        dbs_score: dbs_score,
        risk_level: risk_level,
        summary,
        strengths,
        weaknesses,
        recommendations,
        confidence
      };

      // Save only once with the AI assessment data
      await dbsModel.saveScore(userId, totalScore, {
        dbs_score: dbs_score,
        risk_level: risk_level,
        summary,
        strengths,
        weaknesses,
        recommendations,
        confidence,
        source: "groq",
      });
    } catch (riskErr) {
      console.warn('[AI] DBS analysis failed:', riskErr.message);
      await dbsModel.saveScore(userId, totalScore, {
        dbs_score: totalScore,
        risk_level: riskLevelFromDBS,
        summary: "",
        strengths: [],
        weaknesses: [],
        recommendations: [],
        confidence: 0.5,
        source: "local",
      });
    }

    // Update user risk profile in DB based on DBS score
    try {
      const { updateRiskInDb } = require("../services/dbService");
      await updateRiskInDb(userId, {
        risk_score: dbsAssessment.dbs_score,
        risk_level: dbsAssessment.risk_level,
      });
    } catch (updateErr) {
      console.warn('[DB] Risk update failed:', updateErr.message);
    }

    res.json({
      success: true,
      score: totalScore,
      dbs_score: dbsAssessment.dbs_score,
      risk_level: dbsAssessment.risk_level,
      riskLevelFromDBS,
      ai_analysis: {
        dbs_score: dbsAssessment.dbs_score,
        risk_level: dbsAssessment.risk_level,
        summary: dbsAssessment.summary,
        strengths: dbsAssessment.strengths,
        weaknesses: dbsAssessment.weaknesses,
        recommendations: dbsAssessment.recommendations,
        confidence: dbsAssessment.confidence,
        source: dbsAssessment.source || "groq",
      }
    });
  } catch (err) {
    console.error("DBS submission error:", err);
    res.status(500).json({
      success: false,
      message: "DBS submission failed",
    });
  }
};

const statusFromScore = (score) => {
  const s = Number(score);
  if (s < 40) return "very_poor";
  if (s < 55) return "poor";
  if (s < 70) return "fair";
  if (s < 85) return "good";
  if (s < 95) return "very_good";
  return "excellent";
};

exports.getLatestDBS = async (req, res) => {
  try {
    const userId = req.user.id;

    const score = await dbsModel.getLatestScore(userId);

    if (!score) {
      return res.json({
        success: true,
        data: {
          score: 0,
          status: "not_assessed",
          ai_analysis: null,
          hasScore: false,
        },
      });
    }

    res.json({
      success: true,
      data: {
        id: score.id,
        user_id: score.user_id,
        score: score.score,
        status: statusFromScore(score.score),
        created_at: score.created_at,
        ai_analysis: score.ai_analysis ? JSON.parse(score.ai_analysis) : null,
        hasScore: true,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch DBS",
    });
  }
};

exports.getDBSHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const history = await dbsModel.getScoresHistory(userId);

    res.json({
      success: true,
      data: history || [],
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch DBS history",
    });
  }
};
