const CLAIM_CATEGORIES = {
  upi_fraud: "FIR_LIGHT",
  fake_shopping: "FIR_LIGHT",
  phishing: "FIR_LIGHT",
  account_takeover: "FIR_REQUIRED",
  malware: "FIR_REQUIRED",
  data_breach: "FIR_REQUIRED",
};

module.exports = CLAIM_CATEGORIES;
