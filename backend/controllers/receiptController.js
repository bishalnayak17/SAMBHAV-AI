const receiptModel = require("../models/receiptModel");
const policyModel = require("../models/policyModel");
const dbsModel = require("../models/dbsModel");

// Premium varies by DBS risk level (core concept: DBS-first pricing)
const premiumForDbs = (score) => {
  const s = Number(score) || 70;
  if (s < 60) return 999;
  if (s < 80) return 699;
  return 499;
};

exports.getReceiptByPolicyId = async (req, res) => {
  try {
    const policyId = Number(req.params.policyId);

    if (!policyId || Number.isNaN(policyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid policy id",
      });
    }

    // Verify the policy exists and belongs to the requester (or requester is admin)
    const policy = await policyModel.getPolicyById(policyId);

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: "Policy not found",
      });
    }

    if (req.user.role !== "admin" && Number(policy.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    let receipt = await receiptModel.getReceiptByPolicyId(policyId);

    // Self-heal: if the policy exists but its receipt is missing (e.g. a policy
    // was created during an earlier failure window), generate it now.
    if (!receipt) {
      const latestDbs = await dbsModel.getLatestScore(policy.user_id);
      const premiumAmount = premiumForDbs(latestDbs?.score);
      const receiptNumber =
        "RCPT-" + new Date().getFullYear() + "-" + Date.now() + "-" + policyId;

      try {
        await receiptModel.createReceipt(
          receiptNumber,
          policy.user_id,
          policyId,
          policy.plan_name,
          premiumAmount,
        );
        receipt = await receiptModel.getReceiptByPolicyId(policyId);
        console.log(`[receipt] Self-healed missing receipt for policy ${policyId}`);
      } catch (healErr) {
        console.error("[receipt] Self-heal failed:", healErr.message);
      }
    }

    if (!receipt) {
      return res.status(404).json({
        success: false,
        message: "Receipt not found for this policy.",
      });
    }

    res.json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    console.error("Receipt fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch receipt",
    });
  }
};
