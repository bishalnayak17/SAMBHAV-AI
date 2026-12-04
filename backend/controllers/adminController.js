const db = require("../config/db");
const claimModel = require("../models/claimModel");
const userModel = require("../models/userModel");
const { detectFraudPatterns, predictRiskTrends } = require("../services/aiService");

exports.getAllClaims = async (req, res) => {
  try {
    const rows = await new Promise((resolve, reject) => {
      db.all(
        `SELECT c.*, u.name AS user_name, u.email AS user_email,
                u.risk_score, u.risk_level,
                p.plan_name AS policy_plan
         FROM claims c
         LEFT JOIN users u ON u.id = c.user_id
         LEFT JOIN policies p ON p.id = c.policy_id
         ORDER BY c.created_at DESC, c.id DESC`,
        [],
        (err, rws) => {
          if (err) reject(err);
          else resolve(rws || []);
        },
      );
    });

    const statusFromScore = (score) => {
      const s = Number(score);
      if (s < 40) return "very_poor";
      if (s < 55) return "poor";
      if (s < 70) return "fair";
      if (s < 85) return "good";
      if (s < 95) return "very_good";
      return "excellent";
    };

    const latestDbsByUser = new Map();
    const userWithClaims = [...new Set(rows.map((r) => r.user_id).filter(Boolean))];
    for (const uid of userWithClaims) {
      const row = await new Promise((resolve) => {
        db.get(
          "SELECT score FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
          [uid],
          (err, r) => resolve(r || null),
        );
      });
      latestDbsByUser.set(uid, row ? row.score : null);
    }

    const claims = rows.map((c) => ({
      ...c,
      policy_plan: c.policy_plan || "No policy linked",
      risk_level: c.risk_level || (c.risk_score ? statusFromScore(c.risk_score) : "low"),
      dbsScore: latestDbsByUser.get(c.user_id) ?? null,
    }));

    res.json({
      success: true,
      data: claims,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch claims",
    });
  }
};

const readSingle = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row || {});
    });
  });

exports.getAdminMetrics = async (req, res) => {
  try {
    const totalUsersRow = await readSingle("SELECT COUNT(*) as totalUsers FROM users");
    const totalPoliciesRow = await readSingle("SELECT COUNT(*) as totalPolicies FROM policies");
    const totalClaimsRow = await readSingle("SELECT COUNT(*) as totalClaims FROM claims");
    const approvedClaimsRow = await readSingle(
      "SELECT COUNT(*) as approvedClaims FROM claims WHERE status = 'approved'",
    );
    const rejectedClaimsRow = await readSingle(
      "SELECT COUNT(*) as rejectedClaims FROM claims WHERE status = 'rejected'",
    );
    const totalPayoutRow = await readSingle(
      "SELECT SUM(amount) as totalPayout FROM claims WHERE status = 'approved'",
    );
    const totalClaimsPendingRow = await readSingle(
      "SELECT COUNT(*) as totalClaimsPending FROM claims WHERE status IN ('submitted', 'under_review')",
    );
    const totalExposureRow = await readSingle(
      "SELECT SUM(amount) as totalExposure FROM claims WHERE status IN ('submitted', 'under_review')",
    );
    const totalDbsRow = await readSingle(
      "SELECT COUNT(*) as totalDbsAssessments FROM dbs_scores",
    );
    const avgDbsRow = await readSingle(
      "SELECT AVG(score) as avgDbScore FROM dbs_scores",
    );

    res.json({
      success: true,
      totalUsers: Number(totalUsersRow.totalUsers || 0),
      totalPolicies: Number(totalPoliciesRow.totalPolicies || 0),
      totalClaims: Number(totalClaimsRow.totalClaims || 0),
      totalClaimsPending: Number(totalClaimsPendingRow.totalClaimsPending || 0),
      approvedClaims: Number(approvedClaimsRow.approvedClaims || 0),
      rejectedClaims: Number(rejectedClaimsRow.rejectedClaims || 0),
      totalPayout: Number(totalPayoutRow.totalPayout || 0),
      totalExposure: Number(totalExposureRow.totalExposure || 0),
      totalDBSAssessments: Number(totalDbsRow.totalDbsAssessments || 0),
      averageDBSScore: Number((avgDbsRow.avgDbScore || 0).toFixed(1)),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "DB error" });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await new Promise((resolve, reject) => {
      db.all(
        `SELECT id, name, email, role, risk_score, risk_level, agree_monitoring, created_at
         FROM users ORDER BY created_at DESC`,
        [],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        },
      );
    });

    const usersWithDBS = await Promise.all(
      users.map(async (user) => {
        const latestDBS = await new Promise((resolve) => {
          db.get(
            "SELECT * FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
            [user.id],
            (err, row) => resolve(row),
          );
        });

        const statusFromScore = (score) => {
          const s = Number(score);
          if (s < 40) return "very_poor";
          if (s < 55) return "poor";
          if (s < 70) return "fair";
          if (s < 85) return "good";
          if (s < 95) return "very_good";
          return "excellent";
        };

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          riskScore: user.risk_score,
          riskLevel: user.risk_level,
          agreeMonitoring: user.agree_monitoring,
          dbsScore: latestDBS ? latestDBS.score : null,
          dbsStatus: latestDBS ? statusFromScore(latestDBS.score) : 'not_assessed',
          createdAt: user.created_at,
        };
      }),
    );

    res.json({
      success: true,
      users: usersWithDBS,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
};

exports.getAllPolicies = async (req, res) => {
  try {
    const rows = await new Promise((resolve, reject) => {
      db.all(
        `SELECT p.id, p.user_id, p.plan_name, p.status, p.start_date, p.end_date,
                u.name AS user_name, u.email AS user_email,
                u.risk_score, u.risk_level
         FROM policies p
         LEFT JOIN users u ON u.id = p.user_id
         ORDER BY p.start_date DESC, p.id DESC`,
        [],
        (err, rws) => {
          if (err) reject(err);
          else resolve(rws || []);
        },
      );
    });

    const statusFromScore = (score) => {
      const s = Number(score);
      if (s < 40) return "very_poor";
      if (s < 55) return "poor";
      if (s < 70) return "fair";
      if (s < 85) return "good";
      if (s < 95) return "very_good";
      return "excellent";
    };

    const latestDbsByUser = await new Map();
    const userWithPolicies = [...new Set(rows.map((r) => r.user_id).filter(Boolean))];
    for (const uid of userWithPolicies) {
      const row = await new Promise((resolve) => {
        db.get(
          "SELECT score FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
          [uid],
          (err, r) => resolve(r || null),
        );
      });
      latestDbsByUser.set(uid, row ? row.score : null);
    }

    const policies = rows.map((p) => ({
      id: p.id,
      userId: p.user_id,
      userName: p.user_name || "Unknown",
      userEmail: p.user_email || "—",
      planName: p.plan_name,
      status: p.status,
      startDate: p.start_date,
      endDate: p.end_date,
      dbsScore: latestDbsByUser.get(p.user_id) ?? null,
      riskScore: p.risk_score,
      riskLevel: p.risk_level || (p.risk_score ? statusFromScore(p.risk_score) : "low"),
      createdAt: p.created_at || p.start_date,
    }));

    res.json({
      success: true,
      policies,
      total: policies.length,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Failed to fetch policies" });
  }
};

const ALLOWED_STATUSES = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
];

const resolveClaimId = (req) => {
  const rawId = req.params?.id || req.body?.claimId;
  const numericClaimId = Number(rawId);
  if (!Number.isInteger(numericClaimId) || numericClaimId <= 0) return null;
  return numericClaimId;
};

exports.updateClaimStatus = async (req, res) => {
  try {
    const numericClaimId = resolveClaimId(req);
    const { status, adminNote } = req.body;
    const adminId = req.user.id;

    if (!numericClaimId) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim status",
      });
    }

    const claim = await claimModel.getClaimById(numericClaimId);
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    if (claim.status === "approved" || claim.status === "rejected") {
      return res.status(400).json({
        success: false,
        message: "Claim already finalized and cannot be updated.",
      });
    }

    // Approving or rejecting requires a background check to have been run first.
    if (!claim.background_check) {
      return res.status(400).json({
        success: false,
        message:
          "A background check must be completed before this claim can be approved or rejected.",
      });
    }

    await claimModel.updateClaimReview(
      numericClaimId,
      status,
      adminId,
      typeof adminNote === "string" ? adminNote.trim() : null,
    );

    await claimModel.createClaimStatusHistory(
      numericClaimId,
      claim.status,
      status,
      adminId,
    );

    res.json({
      success: true,
      message: "Claim status updated",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to update claim",
    });
  }
};

exports.getClaimHistory = async (req, res) => {
  try {
    const numericClaimId = resolveClaimId(req);
    if (!numericClaimId) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    const claim = await claimModel.getClaimById(numericClaimId);
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    const history = await claimModel.getClaimHistory(numericClaimId);
    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch claim history",
    });
  }
};

// Single claim detail with joined user + policy + DBS context
exports.getClaimDetail = async (req, res) => {
  try {
    const numericClaimId = resolveClaimId(req);
    if (!numericClaimId) {
      return res.status(400).json({ success: false, message: "Invalid claim ID" });
    }
    const row = await new Promise((resolve, reject) => {
      db.get(
        `SELECT c.*, u.name AS user_name, u.email AS user_email,
                u.risk_score, u.risk_level,
                p.plan_name AS policy_plan
         FROM claims c
         LEFT JOIN users u ON u.id = c.user_id
         LEFT JOIN policies p ON p.id = c.policy_id
         WHERE c.id = ?`,
        [numericClaimId],
        (err, r) => {
          if (err) reject(err);
          else resolve(r || null);
        },
      );
    });
    if (!row) {
      return res.status(404).json({ success: false, message: "Claim not found" });
    }
    const dbsRow = await new Promise((resolve) => {
      db.get(
        "SELECT score FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
        [row.user_id],
        (err, r) => resolve(r || null),
      );
    });
    const history = await claimModel.getClaimHistory(numericClaimId);
    res.json({
      success: true,
      claim: {
        ...row,
        policy_plan: row.policy_plan || "No policy linked",
        dbsScore: dbsRow ? dbsRow.score : null,
      },
      history,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Failed to fetch claim detail" });
  }
};

// Background check: combines user risk, DBS, claim context, and consent-gated
// in-app monitoring signals into a structured review report ("Analysed by Sambhav").
exports.runBackgroundCheck = async (req, res) => {
  try {
    const numericClaimId = resolveClaimId(req);
    if (!numericClaimId) {
      return res.status(400).json({ success: false, message: "Invalid claim ID" });
    }
    const claim = await claimModel.getClaimById(numericClaimId);
    if (!claim) {
      return res.status(404).json({ success: false, message: "Claim not found" });
    }

    // Record that a background check was performed on this claim.
    try {
      await claimModel.markBackgroundCheck(numericClaimId);
    } catch {
      /* tracking is best-effort — the report below is the source of truth */
    }

    const user = await userModel.findUserById(claim.user_id);
    const dbsRow = await new Promise((resolve) => {
      db.get(
        "SELECT score FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
        [claim.user_id],
        (err, r) => resolve(r || null),
      );
    });
    const dbsScore = dbsRow ? dbsRow.score : user?.risk_score ?? null;

    const userClaims = await claimModel.getClaimsByUserId(claim.user_id);
    const totalClaimAmount = userClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const userTotalClaims = userClaims.length;

    // Consent-gated in-app monitoring composite, if available.
    let monitoring = null;
    try {
      const monitoringService = require("../services/monitoringService");
      monitoring = await monitoringService.getMonitoringSummary(claim.user_id);
    } catch {
      monitoring = null;
    }

    const riskScore = user?.risk_score ?? (dbsRow ? dbsScore : 70);
    const riskLevel = user?.risk_level || "medium";

    // Derive an overall flag from multiple signals.
    const signals = [];
    if (Number(claim.amount) > 10000) signals.push("High-value claim (over ₹10,000)");
    if (riskLevel === "high" || Number(riskScore) > 70) signals.push("Holder shows elevated risk");
    if (dbsScore !== null && Number(dbsScore) < 40) signals.push("Low DBS behavioural score");
    if (userTotalClaims > 2) signals.push(`Multiple claims on file (${userTotalClaims})`);
    if (claim.claim_category === "FIR_REQUIRED") signals.push("Incident flagged as FIR-required");

    const flagged = signals.length >= 2;
    const recommendation = flagged
      ? "Approve with enhanced due-diligence: verify documents and confirm UPI recipient identity before disbursal."
      : signals.length === 1
        ? "Standard review: confirm coverage and incident details, then process."
        : "Low risk: holder profile is consistent with safe digital behaviour. Routine processing recommended.";

    const report = {
      analysed_by: "Sambhav",
      claim_id: numericClaimId,
      holder: user
        ? {
            name: user.name,
            email: user.email,
            risk_level: riskLevel,
            risk_score: riskScore,
            dbs_score: dbsScore,
          }
        : null,
      claim: {
        incident_type: claim.incident_type,
        amount: claim.amount,
        claim_category: claim.claim_category,
        status: claim.status,
      },
      total_user_claims: userTotalClaims,
      total_user_claim_amount: totalClaimAmount,
      monitoring: monitoring
        ? {
            consent_enabled: monitoring.consent_enabled,
            composite_score: monitoring.composite_score,
            criteria: monitoring.criteria,
          }
        : null,
      flags: signals,
      flagged,
      recommendation,
      generated_at: new Date().toISOString(),
    };

    res.json({ success: true, report });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Background check failed" });
  }
};

// AI Fraud Detection
exports.getFraudDetection = async (req, res) => {
  try {
    const claims = await claimModel.getAllClaims();
    const recentClaims = claims.slice(0, 50);

    const users = await new Promise((resolve) => db.all("SELECT id, risk_score, risk_level FROM users", [], (err, rows) => resolve(rows || [])));

    const userBehavior = {
      totalUsers: users.length,
      highRiskUsers: users.filter(u => u.risk_level === 'high').length,
      mediumRiskUsers: users.filter(u => u.risk_level === 'medium').length,
      avgRiskScore: users.reduce((sum, u) => sum + (u.risk_score || 0), 0) / users.length || 0
    };

    const result = await detectFraudPatterns(recentClaims, userBehavior);

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Fraud detection failed",
    });
  }
};

// AI Predictive Risk Analytics
exports.getPredictiveRisk = async (req, res) => {
  try {
    const riskHistory = await new Promise((resolve) => db.all(
      "SELECT risk_score, risk_level, created_at FROM users WHERE risk_score IS NOT NULL ORDER BY created_at",
      [],
      (err, rows) => resolve(rows || [])
    ));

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

    res.json({
      success: true,
      ...result,
      claim_trends: claimTrends.slice(0, 30)
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Predictive analytics failed",
    });
  }
};

// AI Fraud Alerts
exports.getFraudAlerts = async (req, res) => {
  try {
    const claims = await claimModel.getAllClaims();

    const alerts = claims
      .filter(c => {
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

    res.json({ success: true, alerts, count: alerts.length });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Alerts failed",
    });
  }
};

// AI Comprehensive User Analysis
exports.getUserAnalysis = async (req, res) => {
  try {
    const targetUserId = Number(req.params.userId);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const [user, policies, claims, dbsRes, receipts] = await Promise.all([
      userModel.findUserById(targetUserId),
      new Promise((resolve) => db.all("SELECT * FROM policies WHERE user_id = ?", [targetUserId], (err, rows) => resolve(rows || []))),
      new Promise((resolve) => db.all("SELECT * FROM claims WHERE user_id = ?", [targetUserId], (err, rows) => resolve(rows || []))),
      new Promise((resolve) => db.get("SELECT * FROM dbs_scores WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", [targetUserId], (err, row) => resolve(row))),
      new Promise((resolve) => db.all("SELECT * FROM receipts WHERE user_id = ?", [targetUserId], (err, rows) => resolve(rows || [])))
    ]);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const activity = {
      totalClaims: claims.length,
      dbsScore: dbsRes?.score || 70,
      totalClaimAmount: claims.reduce((sum, c) => sum + Number(c.amount || 0), 0),
      policyCount: policies.length,
      claimTypes: [...new Set(claims.map(c => c.incident_type).filter(Boolean))]
    };

    // Import AI functions dynamically to avoid circular deps
    const { assessRisk, recommendPolicy, generateDashboardInsights } = require("../services/aiService");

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

    res.json({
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
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "User analysis failed",
    });
  }
};
