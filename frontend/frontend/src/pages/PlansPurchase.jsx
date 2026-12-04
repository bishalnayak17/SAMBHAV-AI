import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import PageContainer from "../components/layout/PageContainer";
import SectionHeader from "../components/common/SectionHeader";
import api from "../services/api";

const PLAN_DETAILS = {
  basic: {
    label: "Basic Plan",
    coverage: [
      "UPI fraud incidents",
      "Account takeover protection",
      "Unauthorized transaction coverage",
    ],
  },
  advanced: {
    label: "Advanced Plan",
    coverage: [
      "Everything in Basic Plan",
      "Phishing and social engineering support",
      "High-risk fraud event protection",
    ],
  },
};

const ANNUAL_PREMIUM = {
  basic: 499,
  advanced: 999,
};

const formatInr = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const getPremium = (planName, duration) => {
  const annual = ANNUAL_PREMIUM[planName] || 0;
  return Math.round((annual / 12) * duration);
};

const riskFromDbs = (score) => {
  const s = Number(score) || 0;
  if (s < 60) {
    return {
      level: "High Risk",
      recommendedPlan: "advanced",
      premium: 999,
      color: "#dc2626",
      badgeBg: "rgba(220, 38, 38, 0.1)",
      badgeBorder: "rgba(220, 38, 38, 0.3)",
      message: "Your low DBS score indicates higher fraud exposure, so a higher-coverage plan with a higher premium is recommended.",
    };
  }
  if (s < 80) {
    return {
      level: "Medium Risk",
      recommendedPlan: "basic",
      premium: 699,
      color: "#d97706",
      badgeBg: "rgba(217, 119, 6, 0.1)",
      badgeBorder: "rgba(217, 119, 6, 0.3)",
      message: "Your moderate DBS score is balanced with standard protection at a mid-tier premium.",
    };
  }
  return {
    level: "Low Risk",
    recommendedPlan: "basic",
    premium: 499,
    color: "#059669",
    badgeBg: "rgba(5, 150, 105, 0.1)",
    badgeBorder: "rgba(5, 150, 105, 0.3)",
    message: "Your high DBS score means low fraud exposure — you only need a lighter, lower-premium plan.",
  };
};

const ConfirmPurchase = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const planName = location.state?.planName;
  const duration = Number(location.state?.duration || 12);
  const endDate = location.state?.endDate;

  const isValidPlan = planName === "basic" || planName === "advanced";
  const hasValidState = Boolean(isValidPlan && endDate);

  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [purchaseConfirmed, setPurchaseConfirmed] = useState(false);
  // The personal information form was already completed on the previous page (/plans/confirm),
  // so mark it as completed by default to allow purchase confirmation.
  const [formCompleted, setFormCompleted] = useState(true);
  const [dbsScore, setDbsScore] = useState(
    Number.isFinite(location.state?.dbsScore) && location.state?.dbsScore > 0
      ? location.state?.dbsScore
      : 70,
  );
  const [initialAadhar, setInitialAadhar] = useState("");
  const [initialName, setInitialName] = useState("");
  const [initialPhone, setInitialPhone] = useState("");

  // If the DBS score wasn't passed via router state, fetch it.
  useEffect(() => {
    if (Number.isFinite(dbsScore) && dbsScore > 0) return;
    let mounted = true;
    const fetchDbs = async () => {
      try {
        const res = await api.get("/dbs/latest");
        const fetched = Number(res?.data?.data?.score);
        if (mounted && Number.isFinite(fetched) && fetched > 0) {
          setDbsScore(fetched);
        }
      } catch (err) {
        // Non-fatal: keep default 70
      }
    };
    fetchDbs();
    return () => { mounted = false; };
  }, [dbsScore]);

  // Fetch user profile for pre-filling personal info form
  useEffect(() => {
    let mounted = true;
    const fetchUserProfile = async () => {
      try {
        const res = await api.get("/user/summary");
        if (mounted && res?.data?.success) {
          const data = res.data.data || {};
          setInitialAadhar(data.aadhar_number || "");
          setInitialName(data.name || "");
          setInitialPhone(data.phone || "");
        }
      } catch (err) {
        // Non-fatal: keep defaults empty
      }
    };
    fetchUserProfile();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!hasValidState) {
      navigate("/plans", { replace: true });
    }
  }, [hasValidState, navigate]);

  const details = useMemo(() => PLAN_DETAILS[planName] || PLAN_DETAILS.basic, [planName]);
  const premium = useMemo(() => getPremium(planName, duration), [planName, duration]);
  const risk = useMemo(() => riskFromDbs(dbsScore), [dbsScore]);

  const handleConfirm = async () => {
    if (loading || !agreed || !formCompleted) return;

    try {
      setError("");
      setLoading(true);

      const response = await api.post("/policy/create", {
        planName,
        endDate,
      });

      if (response?.data?.success === false) {
        throw new Error(response?.data?.message || "Policy activation failed.");
      }

      setPurchaseConfirmed(true);
      setLoading(false);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Could not activate policy. Please try again.";
      setError(message);
      setLoading(false);
    }
  };

  return (
    <PageContainer>
      <SectionHeader
        title="Confirm Your Protection"
        subtitle="Review policy details, accept terms, and confirm activation."
      />

      <div style={styles.grid}>
        <Card variant="elevated" padding="lg" style={styles.summaryCard}>
          <h2 style={styles.cardTitle}>Policy Summary</h2>
          <div style={styles.row}>
            <span style={styles.label}>Plan</span>
            <span style={styles.value}>{details.label}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>Duration</span>
            <span style={styles.value}>{duration} months</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>End Date</span>
            <span style={styles.value}>{endDate}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>Estimated Premium</span>
            <span style={styles.value}>{formatInr(premium)}</span>
          </div>

          <p style={styles.caption}>Final receipt details are generated by the backend at issuance.</p>

          <h3 style={styles.coverageTitle}>Coverage Includes</h3>
          <ul style={styles.coverageList}>
            {details.coverage.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>

        {/* Terms & Conditions + Confirm Purchase */}
        {!purchaseConfirmed && (
          <Card variant="subtle" padding="lg">
            <h2 style={styles.cardTitle}>Terms & Conditions</h2>
            <ul style={styles.termsList}>
              <li>Coverage applies only to listed protection modules.</li>
              <li>Claims require valid supporting documentation.</li>
              <li>Fraudulent claims may result in policy termination.</li>
              <li>DBS integrity can affect claim eligibility assessment.</li>
              <li>Personal information must be accurate and complete.</li>
            </ul>

            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                disabled={loading}
              />
              <span>I agree to Sambhav Digital Protection Terms.</span>
            </label>

            {error ? (
              <p style={styles.error}>{error}</p>
            ) : null}

            <div style={styles.actions}>
              <Button variant="ghost" onClick={() => navigate("/plans")} disabled={loading}>
                Back
              </Button>
              <Button
                onClick={handleConfirm}
                loading={loading}
                disabled={!agreed || !formCompleted || loading}
              >
                {loading ? "Activating Policy..." : "Confirm Purchase"}
              </Button>
            </div>
          </Card>
        )}

        {/* Success message when purchase is confirmed */}
        {purchaseConfirmed && (
          <div style={{ padding: "24px", textAlign: "center" }}>
            <Card variant="elevated" padding="lg" style={{ width: "90%", margin: "20px auto" }}>
              <div style={{ padding: "24px", textAlign: "center" }}>
                <h3 style={{
                  color: "var(--accent-primary)",
                  fontWeight: 700,
                  margin: "0 0 16px 0",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}>
                  Policy Purchase Successful
                </h3>
                <p style={{
                  color: "var(--text-primary)",
                  fontSize: "16px",
                  margin: "16px 0",
                  lineHeight: 1.5
                }}>
                  Congratulations! You have successfully purchased <strong>{details.label}</strong> policy.
                </p>
                <p style={{
                  color: "var(--text-secondary)",
                  fontSize: "14px",
                  margin: "16px 0 0 0"
                }}>
                  Your digital protection is now active. You can view your policy details in the <strong>Policies</strong> section.
                </p>
                <div style={{ marginTop: "24px", display: "flex", justifyContent: "center" }}>
                  <button
                    onClick={() => window.location.href = "/dashboard"}
                    style={{
                      padding: "12px 24px",
                      backgroundColor: "var(--accent-primary)",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "15px"
                    }}
                  >
                    Return to Dashboard
                  </button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </PageContainer>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "18px",
    alignItems: "start",
  },
  summaryCard: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "20px",
    color: "var(--text-primary)",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    borderBottom: "1px solid var(--border)",
    paddingBottom: "8px",
  },
  label: {
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  value: {
    color: "var(--text-primary)",
    fontWeight: 600,
    fontSize: "14px",
  },
  caption: {
    margin: "6px 0 0",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  coverageTitle: {
    margin: "10px 0 0",
    fontSize: "16px",
    color: "var(--text-primary)",
  },
  coverageList: {
    margin: 0,
    paddingLeft: "18px",
    color: "var(--text-secondary)",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  termsList: {
    margin: "8px 0 0",
    paddingLeft: "18px",
    color: "var(--text-secondary)",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  checkboxLabel: {
    marginTop: "14px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "var(--text-primary)",
    fontSize: "14px",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
    marginTop: "10px",
    fontSize: "14px",
  },
  actions: {
    marginTop: "16px",
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
  },
  riskCard: {
    marginTop: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  riskHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
  },
  riskTitle: {
    margin: 0,
    fontSize: "18px",
    color: "var(--text-primary)",
  },
  riskSubtitle: {
    margin: "4px 0 0",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  riskBadge: {
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    borderWidth: "1px",
    borderStyle: "solid",
    whiteSpace: "nowrap",
  },
  riskGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "12px",
  },
  riskStat: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    padding: "12px",
    borderRadius: "8px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
  },
  riskStatLabel: {
    fontSize: "11px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--text-secondary)",
  },
  riskStatValue: {
    fontSize: "16px",
    fontWeight: 700,
    color: "var(--text-primary)",
  },
  riskMessage: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.55,
    color: "var(--text-secondary)",
  },
  riskWarn: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.55,
    color: "#a12727",
    padding: "10px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(161, 39, 39, 0.06)",
    border: "1px solid rgba(161, 39, 39, 0.2)",
  },
};
export default ConfirmPurchase;