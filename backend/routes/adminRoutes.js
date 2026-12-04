const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const userModel = require('../models/userModel');
const dbsModel = require('../models/dbsModel');
const db = require('../config/db');
const adminController = require('../controllers/adminController');

// Helper function for score status
const statusFromScore = (score) => {
  const s = Number(score);
  if (s < 40) return "very_poor";
  if (s < 55) return "poor";
  if (s < 70) return "fair";
  if (s < 85) return "good";
  if (s < 95) return "very_good";
  return "excellent";
};

// Admin dashboard - overall statistics
router.get('/', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    // Total users
    const totalUsersResult = await new Promise((resolve) => {
      db.all("SELECT COUNT(*) as count FROM users", [], (err, rows) => resolve(rows[0].count));
    });

    // Active users (users with risk_score set)
    const activeUsersResult = await new Promise((resolve) => {
      db.get("SELECT COUNT(*) as count FROM users WHERE risk_score > 0", [], (err, row) => resolve(row.count));
    });

    // Total DBS scores
    const totalDBSResult = await new Promise((resolve) => {
      db.get("SELECT COUNT(*) as count FROM dbs_scores", [], (err, row) => resolve(row.count));
    });

    // Average DBS score
    const avgDBSResult = await new Promise((resolve) => {
      db.get("SELECT AVG(score) as avg_score FROM dbs_scores", [], (err, row) => resolve(row.avg_score));
    });

    res.json({
      success: true,
      stats: {
        totalUsers: Number(totalUsersResult || 0),
        activeUsers: Number(activeUsersResult || 0),
        totalDBSAssessments: Number(totalDBSResult || 0),
        averageDBSScore: Number(avgDBSResult || 0).toFixed(1),
      }
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
});

// Admin metrics - aggregate platform overview (users, policies, claims, payouts)
router.get('/metrics', authMiddleware, roleMiddleware('admin'), adminController.getAdminMetrics);

// Admin users - list of all registered users
router.get('/users', authMiddleware, roleMiddleware('admin'), adminController.getAllUsers);

// Admin policies - list of all purchased policies with user risk data
router.get('/policies', authMiddleware, roleMiddleware('admin'), adminController.getAllPolicies);

// Admin claims - list of all claims (with holder + policy + DBS context)
router.get('/claims', authMiddleware, roleMiddleware('admin'), adminController.getAllClaims);

// Admin claim detail
router.get('/claims/:id', authMiddleware, roleMiddleware('admin'), adminController.getClaimDetail);

// Admin claim status update (approve / reject / move to review)
router.patch('/claims/:id/status', authMiddleware, roleMiddleware('admin'), adminController.updateClaimStatus);

// Admin claim status history
router.get('/claims/:id/history', authMiddleware, roleMiddleware('admin'), adminController.getClaimHistory);

// Admin background check for a claim
router.post('/claims/:id/background-check', authMiddleware, roleMiddleware('admin'), adminController.runBackgroundCheck);

// Get individual user profile with DBS history
router.get('/users/:userId', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const targetUserId = Number(req.params.userId);

    // Get user profile
    const user = await userModel.findUserById(targetUserId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get latest DBS score
    const latestDBS = await dbsModel.getLatestScore(targetUserId);

    // Get DBS history
    const dbsHistory = await dbsModel.getScoresHistory(targetUserId);

    // Get user claims
    const claimModel = require('../models/claimModel');
    const claims = await claimModel.getClaimsByUserId(targetUserId);

    // Get user policies
    const policyModel = require('../models/policyModel');
    const policies = await policyModel.getPoliciesByUserId(targetUserId);

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        riskScore: user.risk_score,
        riskLevel: user.risk_level,
        agreeMonitoring: user.agree_monitoring,
        createdAt: user.created_at
      },
      latestDBS: latestDBS ? {
        score: latestDBS.score,
        status: statusFromScore(latestDBS.score),
        createdAt: latestDBS.created_at,
        aiAnalysis: latestDBS.ai_analysis ? JSON.parse(latestDBS.ai_analysis) : null
      } : null,
      dbsHistory: dbsHistory.map(item => ({
        id: item.id,
        score: item.score,
        status: statusFromScore(item.score),
        createdAt: item.created_at,
        source: item.ai_analysis ? 'AI-analyzed' : 'local'
      })),
      claims: claims.length,
      policies: policies.length
    });
  } catch (err) {
    console.error('Admin user profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch user profile' });
  }
});

// Get user DBS score details
router.get('/users/:userId/dbs', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const targetUserId = Number(req.params.userId);
    const latestDBS = await dbsModel.getLatestScore(targetUserId);

    if (!latestDBS) {
      return res.json({
        success: true,
        latestDBS: null
      });
    }

    res.json({
      success: true,
      latestDBS: {
        id: latestDBS.id,
        score: latestDBS.score,
        status: statusFromScore(latestDBS.score),
        createdAt: latestDBS.created_at,
        aiAnalysis: latestDBS.ai_analysis ? JSON.parse(latestDBS.ai_analysis) : null
      }
    });
  } catch (err) {
    console.error('Admin user DBS detail error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch DBS details' });
  }
});

// Get user DBS history
router.get('/users/:userId/history', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const targetUserId = Number(req.params.userId);
    const dbsHistory = await dbsModel.getScoresHistory(targetUserId);

    res.json({
      success: true,
      dbsHistory: dbsHistory.map(item => ({
        id: item.id,
        score: item.score,
        status: statusFromScore(item.score),
        createdAt: item.created_at,
        source: item.ai_analysis ? 'AI-analyzed' : 'local'
      }))
    });
  } catch (err) {
    console.error('Admin user DBS history error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch DBS history' });
  }
});

module.exports = router;