const PLAN_MODULES = {
  basic: {
    summary: "Basic digital protection covering fraud and unauthorized access.",
    modules: ["upi_fraud", "account_takeover", "fake_shopping"],
  },

  advanced: {
    summary: "Extended protection including scams, phishing, malware, and data breaches.",
    modules: [
      "upi_fraud",
      "account_takeover",
      "fake_shopping",
      "phishing",
      "malware",
      "data_breach",
    ],
  },

};

module.exports = PLAN_MODULES;
