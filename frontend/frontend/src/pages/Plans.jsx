import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import PageContainer from "../components/layout/PageContainer";
import SectionHeader from "../components/common/SectionHeader";
import api from "../services/api";

const PLANS = [
  {
    planName: "basic",
    title: "Basic Plan",
    description:
      "Core digital protection with coverage for UPI fraud and account takeover incidents.",
    coverage: ["UPI fraud incidents", "Account takeover events"],
    minDbsScore: 60,
  },
  {
    planName: "advanced",
    title: "Advanced Plan",
    description:
      "Extended coverage for high-risk scenarios including phishing and advanced fraud vectors.",
    coverage: ["Everything in Basic", "Phishing support", "Expanded fraud coverage"],
    minDbsScore: 0,
  },
];

const addMonths = (months) => {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split("T")[0];
};

// DBS risk classification (mirrors backend dbsController logic)
// Low DBS (< 60) = High Risk and must be forced onto the higher-tier plan.
const dbsRisk = (score) => {
  const s = Number(score);
  if (!Number.isFinite(s)) return { level: "Unknown Risk", highRisk: false };
  if (s < 60) return { level: "High Risk", highRisk: true };
  if (s < 80) return { level: "Medium Risk", highRisk: false };
  return { level: "Low Risk", highRisk: false };
};

  const Plans = () => {
  const navigate = useNavigate();
  const [durationMonths, setDurationMonths] = useState(12);
  const [dbsScore, setDbsScore] = useState(70);
  const [blockedPlan, setBlockedPlan] = useState(null);

  useEffect(() => {
    const fetchDbs = async () => {
      try {
        const res = await api.get("/dbs/latest");
        if (res.data?.data?.score !== undefined) {
          setDbsScore(res.data.data.score);
        }
      } catch (err) {
        console.warn("Could not fetch DBS for plans recommendation", err);
      }
    };
    fetchDbs();
  }, []);

  const risk = dbsRisk(dbsScore);

  const handlePurchase = (planName) => {
    // Users with a low DBS (high risk) must mandatorily take the higher-tier plan.
    if (risk.highRisk && planName === "basic") {
      setBlockedPlan(planName);
      return;
    }
    const endDate = addMonths(Number(durationMonths));
    navigate("/plans/confirm", {
      state: {
        planName,
        duration: Number(durationMonths),
        endDate,
        dbsScore,
      },
    });
  };

  return (
    <PageContainer>
      <SectionHeader
        title="Plans"
        subtitle="Choose a protection module and duration, then review details before activation."
      />

      <div style={styles.controls}>
        <label htmlFor="duration" style={styles.durationLabel}>
          Policy Duration
        </label>
        <select
          id="duration"
          style={styles.select}
          value={durationMonths}
          onChange={(e) => setDurationMonths(Number(e.target.value))}
        >
          <option value={3}>3 months</option>
          <option value={6}>6 months</option>
          <option value={12}>12 months</option>
        </select>
      </div>

      <div style={styles.grid}>
        {PLANS.map((item) => (
          <Card key={item.planName} variant="elevated" padding="lg" style={styles.card}>
            <h3 style={styles.cardTitle}>{item.title}</h3>
            <p style={styles.cardText}>{item.description}</p>
            <ul style={styles.coverageList}>
              {item.coverage.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <Button
              onClick={() => handlePurchase(item.planName)}
              type="button"
              disabled={risk.highRisk && item.planName === "basic"}
            >
              {risk.highRisk && item.planName === "basic"
                ? "Not available for Low DBS"
                : "Continue to Confirm"}
            </Button>
          </Card>
        ))}
      </div>

      {blockedPlan && (
        <div style={styles.backdrop}>
          <div style={styles.dialog}>
            <h3 style={styles.dialogTitle}>Low DBS Score – Plan Restricted</h3>
            <p style={styles.dialogText}>
              Your DBS score is <strong>{dbsScore}/100</strong> ({risk.level}), which indicates{" "}
              <strong>high fraud exposure</strong>. For your protection, the <strong>{blockedPlan.charAt(0).toUpperCase() + blockedPlan.slice(1)} Plan</strong> is not available to users with a low DBS score.
            </p>
            <p style={styles.dialogText}>
              Please select the <strong>Advanced Plan</strong>, or improve your DBS score before choosing a lower-tier plan.
            </p>
            <Button onClick={() => setBlockedPlan(null)} type="button" style={styles.dialogButton}>
              Understood
            </Button>
          </div>
        </div>
      )}
    </PageContainer>
  );
};

const styles = {
  controls: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  durationLabel: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    fontWeight: 600,
  },
  select: {
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "10px 12px",
    minHeight: "44px",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
  },
  grid: {
    marginTop: "6px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "14px",
  },
  card: {
    minHeight: "230px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  cardTitle: {
    color: "var(--text-primary)",
    fontSize: "20px",
  },
  cardText: {
    color: "var(--text-secondary)",
    fontSize: "14px",
    lineHeight: "1.5",
  },
  coverageList: {
    margin: 0,
    paddingLeft: "18px",
    color: "var(--text-secondary)",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    fontSize: "13px",
    lineHeight: "1.45",
    flex: 1,
  },
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
  dialog: {
    backgroundColor: "var(--surface)",
    borderRadius: "16px",
    padding: "24px",
    width: "340px",
    maxWidth: "90vw",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  },
  dialogTitle: {
    margin: 0,
    fontSize: "18px",
    color: "var(--text-primary)",
  },
  dialogText: {
    marginTop: "12px",
    fontSize: "14px",
    color: "var(--text-secondary)",
    lineHeight: 1.5,
  },
  dialogButton: {
    marginTop: "16px",
    alignSelf: "flex-end",
    backgroundColor: "#1f2937",
    color: "#fff",
  },
};

export default Plans;
