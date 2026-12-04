const db = require("../config/db");
const policyModel = require("../models/policyModel");
const claimModel = require("../models/claimModel");
const dbsModel = require("../models/dbsModel");
const userModel = require("../models/userModel");
const { generateDashboardInsights, assessRisk } = require("../services/aiService");

const getUserPolicies = async (req, res) => {
  try {
    const policies = (await policyModel.getPoliciesByUserId(req.user.id)) || [];

    res.json({
      success: true,
      data: policies || [],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch policies",
    });
  }
};

const getUserClaims = async (req, res) => {
  try {
    const claims = (await claimModel.getClaimsByUserId(req.user.id)) || [];

    res.json({
      success: true,
      data: claims || [],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch claims",
    });
  }
};

const getUserSummary = async (req, res) => {
  try {
    const policies = (await policyModel.getPoliciesByUserId(req.user.id)) || [];
    const claims = (await claimModel.getClaimsByUserId(req.user.id)) || [];
    const user = await userModel.findUserById(req.user.id);

    const dbsData = await dbsModel.getLatestScore(req.user.id);

    const dbs = dbsData ? dbsData.score : 70;

    // Get AI risk assessment
    let riskAssessment = { risk_score: 50, risk_level: 'medium', explanation: 'Assessment completed' };
    try {
      const { risk_score, risk_level, explanation } = await assessRisk(req.user.id, {
        totalClaims: claims.length,
        dbsScore: dbs,
        loginCount: 12,
        totalClaimsEver: claims.length,
        totalClaimAmount: claims.reduce((sum, c) => sum + Number(c.amount || 0), 0),
        policyCount: policies.length
      });
      riskAssessment = { risk_score, risk_level, explanation };
    } catch (riskErr) {
      console.warn('[AI] Risk assessment failed:', riskErr.message);
    }

    res.json({
      success: true,
      data: {
        dbsScore: dbs,
        policyCount: policies.length,
        claimCount: claims.length,
        risk_score: riskAssessment.risk_score,
        risk_level: riskAssessment.risk_level,
        risk_explanation: riskAssessment.explanation,
        activeClaims: claims.filter(c => ['submitted', 'under_review'].includes(c.status)).length,
        totalClaimAmount: claims.reduce((sum, c) => sum + Number(c.amount || 0), 0)
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// New endpoint for AI dashboard insights
const getDashboardInsights = async (req, res) => {
  try {
    const policies = (await policyModel.getPoliciesByUserId(req.user.id)) || [];
    const claims = (await claimModel.getClaimsByUserId(req.user.id)) || [];
    const user = await userModel.findUserById(req.user.id);
    const dbsData = await dbsModel.getLatestScore(req.user.id);

    const userData = {
      id: user.id,
      name: user.name,
      role: user.role,
      riskScore: user.risk_score,
      riskLevel: user.risk_level,
      dbsScore: dbsData?.score || 70,
      policyCount: policies.length,
      claimCount: claims.length,
      activeClaims: claims.filter(c => ['submitted', 'under_review'].includes(c.status)).length,
      totalClaimAmount: claims.reduce((sum, c) => sum + Number(c.amount || 0), 0)
    };

    const insights = await generateDashboardInsights(userData, {});

    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// New endpoint to save user personal information during plan purchase
const saveUserPersonalInfo = (req, res) => {
  const { aadhar_number, address_line1, address_line2, state, city, pin_code, payment_method } = req.body;
  const userId = req.user.id;

  // Build update query dynamically based on provided fields
  const updateFields = [];
  const updateValues = [];

  if (aadhar_number !== undefined) {
    updateFields.push("aadhar_number = ?");
    updateValues.push(aadhar_number);
  }
  if (address_line1 !== undefined) {
    updateFields.push("address_line1 = ?");
    updateValues.push(address_line1);
  }
  if (address_line2 !== undefined) {
    updateFields.push("address_line2 = ?");
    updateValues.push(address_line2);
  }
  if (state !== undefined) {
    updateFields.push("state = ?");
    updateValues.push(state);
  }
  if (city !== undefined) {
    updateFields.push("city = ?");
    updateValues.push(city);
  }
  if (pin_code !== undefined) {
    updateFields.push("pin_code = ?");
    updateValues.push(pin_code);
  }
  if (payment_method !== undefined) {
    updateFields.push("payment_method = ?");
    updateValues.push(payment_method);
  }

  if (updateFields.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No fields to update",
    });
  }

  updateValues.push(userId);

  const query = `
    UPDATE users
    SET ${updateFields.join(", ")}
    WHERE id = ?
  `;

  db.run(query, updateValues, function (err) {
    if (err) {
      console.error("Save personal info error:", err);
      return res.status(500).json({
        success: false,
        message: "Failed to save personal information",
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Fetch updated user data
    userModel.findUserById(userId)
      .then((user) => {
        if (!user) {
          return res.status(404).json({
            success: false,
            message: "User not found after update",
          });
        }

        res.json({
          success: true,
          data: {
            aadhar_number: user.aadhar_number,
            address_line1: user.address_line1,
            address_line2: user.address_line2,
            state: user.state,
            city: user.city,
            pin_code: user.pin_code,
            payment_method: user.payment_method,
          },
          message: "Personal information saved successfully",
        });
      })
      .catch((err2) => {
        console.error("Fetch user after update error:", err2);
        res.status(500).json({
          success: false,
          message: "Failed to fetch updated user data",
        });
      });
  });
};

module.exports = {
  getUserPolicies,
  getUserClaims,
  getUserSummary,
  getDashboardInsights,
  saveUserPersonalInfo,
};

