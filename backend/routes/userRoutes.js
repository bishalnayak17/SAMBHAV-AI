const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// User-only routes - admins are blocked from accessing user data
router.get("/summary", authMiddleware, roleMiddleware("user"), userController.getUserSummary);
router.get("/policies", authMiddleware, roleMiddleware("user"), userController.getUserPolicies);
router.get("/claims", authMiddleware, roleMiddleware("user"), userController.getUserClaims);
router.get("/dashboard-insights", authMiddleware, roleMiddleware("user"), userController.getDashboardInsights);

router.post("/personal-info", authMiddleware, roleMiddleware("user"), userController.saveUserPersonalInfo);

module.exports = router;


