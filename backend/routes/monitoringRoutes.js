const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const monitoringModel = require("../models/monitoringModel");
const monitoringService = require("../services/monitoringService");
const userModel = require("../models/userModel");

// Track a consented in-app activity event (user, self-only).
// Only records if the user has enabled monitoring consent (agree_monitoring = 1).
router.post("/track", authMiddleware, roleMiddleware("user"), async (req, res) => {
  try {
    const userId = Number(req.user.id);
    const { eventType, detail, pagePath } = req.body || {};

    const consent = await monitoringModel.getConsentByUser(userId);
    if (!consent) {
      // Consent not enabled — do not store anything.
      return res.json({ success: true, tracked: false, reason: "consent_not_enabled" });
    }

    // trackEvent resolves false (instead of rejecting) when the monitoring
    // table is unavailable — monitoring is best-effort and must not 500.
    const tracked = await monitoringModel.trackEvent(userId, eventType, detail, pagePath, "in_app");
    res.json({ success: true, tracked: Boolean(tracked) });
  } catch (err) {
    console.error("Monitoring track error:", err.message);
    res.status(400).json({ success: false, message: "Could not record event" });
  }
});

// Admin: per-user monitored criteria scores ("Analysed by Sambhav").
router.get("/summary/:userId", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const targetUserId = Number(req.params.userId);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }
    const summary = await monitoringService.getMonitoringSummary(targetUserId);
    if (!summary) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json(summary);
  } catch (err) {
    console.error("Monitoring summary error:", err.message);
    res.status(500).json({ success: false, message: "Failed to build monitoring summary" });
  }
});

// User: their own monitored criteria scores (self-only, consent-gated display).
router.get("/me", authMiddleware, roleMiddleware("user"), async (req, res) => {
  try {
    const userId = Number(req.user.id);
    const summary = await monitoringService.getMonitoringSummary(userId);
    if (!summary) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json(summary);
  } catch (err) {
    console.error("Monitoring self summary error:", err.message);
    res.status(500).json({ success: false, message: "Failed to build monitoring summary" });
  }
});

module.exports = router;
