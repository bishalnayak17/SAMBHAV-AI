import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../common/Card";
import Button from "../common/Button";
import api from "../../services/api";

const AIPolicyRecommendation = ({ onClose, userContext = {} }) => {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchRecommendation = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.post("/ai/recommend-policy");

        if (res?.data?.success === false) {
          throw new Error(res?.data?.message || "Recommendation failed");
        }

        if (mounted) {
          setRecommendation(res.data);
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to get recommendation";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchRecommendation();
    return () => { mounted = false; };
  }, []);

  const PLAN_DETAILS = {
    basic: {
      label: "Basic Plan",
      price: 499,
      coverage: ["UPI fraud incidents", "Account takeover protection", "Unauthorized transaction coverage"],
      color: "var(--accent-primary)"
    },
    advanced: {
      label: "Advanced Plan",
      price: 999,
      coverage: ["Everything in Basic Plan", "Phishing and social engineering support", "High-risk fraud event protection"],
      color: "#1a5c42"
    }
  };

  if (loading) {
    return (
      <Card variant="elevated" padding="lg" style={styles.container}>
        <div style={styles.loading}>
          <div style={styles.spinner} aria-hidden="true" />
          <p>AI is analyzing your profile...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="subtle" padding="lg" style={styles.errorContainer}>
        <p style={styles.errorText}>Recommendation unavailable</p>
        <p style={styles.errorDetail}>{error}</p>
      </Card>
    );
  }

  if (!recommendation) return null;

  const plan = PLAN_DETAILS[recommendation.recommended_plan] || PLAN_DETAILS.basic;
  const alignmentColors = {
    high: { bg: "rgba(16, 185, 129, 0.1)", text: "#059669", border: "rgba(16, 185, 129, 0.3)" },
    medium: { bg: "rgba(245, 158, 11, 0.1)", text: "#d97706", border: "rgba(245, 158, 11, 0.3)" },
    low: { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626", border: "rgba(239, 68, 68, 0.3)" }
  };
  const alignment = alignmentColors[recommendation.risk_alignment] || alignmentColors.medium;

  return (
    <Card variant="elevated" padding="lg" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.badge} aria-hidden="true">🤖</div>
          <div>
            <h3 style={styles.title}>AI Policy Recommendation</h3>
            <p style={styles.subtitle}>Personalized based on your risk profile</p>
          </div>
        </div>
        <span style={{
          ...styles.confidenceBadge,
          backgroundColor: alignment.bg,
          color: alignment.text,
          borderColor: alignment.border
        }}>
          {Math.round((recommendation.confidence || 0) * 100)}% Confidence
        </span>
      </div>

      {/* Recommended Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
        style={{
          ...styles.recommendedCard,
          borderColor: plan.color,
          background: `linear-gradient(135deg, ${plan.color}15 0%, var(--surface) 100%)`
        }}
      >
        <div style={styles.planHeader}>
          <div>
            <span style={{
              ...styles.planBadge,
              backgroundColor: plan.color,
              color: "#fff"
            }}>
              {plan.label}
            </span>
            <h4 style={styles.planName}>{plan.label}</h4>
          </div>
          <div style={styles.planPrice}>
            <span style={styles.priceAmount}>₹{plan.price}</span>
            <span style={styles.pricePeriod}>/year</span>
          </div>
        </div>

        <div style={styles.alignmentRow}>
          <span style={{
            ...styles.alignmentBadge,
            backgroundColor: alignment.bg,
            color: alignment.text,
            borderColor: alignment.border
          }}>
            {recommendation.risk_alignment?.toUpperCase() || "MEDIUM"} RISK ALIGNMENT
          </span>
        </div>

        <p style={styles.reasoning}>{recommendation.reasoning}</p>

        <div style={styles.coverageList}>
          <p style={styles.coverageLabel}>Coverage Includes:</p>
          <ul style={styles.coverageItems}>
            {plan.coverage.map((item, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} style={styles.coverageItem}>
                <span style={styles.coverageCheck} aria-hidden="true">✓</span>
                <span>{item}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        {recommendation.coverage_gaps && recommendation.coverage_gaps.length > 0 && (
          <div style={styles.gapsSection}>
            <p style={styles.gapsLabel}>Consider Also:</p>
            <ul style={styles.gapsItems}>
              {recommendation.coverage_gaps.map((gap, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }} style={styles.gapItem}>
                  <span style={styles.gapIcon} aria-hidden="true">+</span>
                  <span>{gap}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>

      {/* Savings & Suggestions */}
      <div style={styles.detailsGrid}>
        <Card variant="subtle" padding="md" style={styles.detailCard}>
          <p style={styles.detailLabel}>Estimated Annual Value</p>
          <p style={{
            ...styles.detailValue,
            color: recommendation.estimated_annual_savings > 0 ? "#059669" : "var(--text-primary)"
          }}>
            {recommendation.estimated_annual_savings > 0
              ? `₹${recommendation.estimated_annual_savings.toLocaleString()} potential savings`
              : "Optimized coverage"}
          </p>
        </Card>

        <Card variant="subtle" padding="md" style={styles.detailCard}>
          <p style={styles.detailLabel}>AI Confidence</p>
          <p style={styles.detailValue}>{Math.round((recommendation.confidence || 0) * 100)}%</p>
        </Card>
      </div>

      {/* Additional Suggestions */}
      {recommendation.additional_suggestions && recommendation.additional_suggestions.length > 0 && (
        <Card variant="subtle" padding="md" style={styles.suggestionsCard}>
          <p style={styles.suggestionsLabel}>Additional Suggestions</p>
          <ul style={styles.suggestionsList}>
            {recommendation.additional_suggestions.map((suggestion, i) => (
              <motion.li key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} style={styles.suggestionItem}>
                <span style={styles.suggestionBullet} aria-hidden="true">→</span>
                <span>{suggestion}</span>
              </motion.li>
            ))}
          </ul>
        </Card>
      )}

      <div style={styles.actions}>
        <Button variant="ghost" onClick={onClose} style={styles.closeButton}>
          Not Now
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            onClose?.();
            window.location.href = "/plans";
          }}
          style={styles.selectButton}
        >
          Select {plan.label}
        </Button>
      </div>
    </Card>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  loading: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    padding: "20px",
    color: "var(--text-secondary)",
  },
  spinner: {
    width: "28px",
    height: "28px",
    border: "3px solid var(--border)",
    borderTopColor: "var(--accent-primary)",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  errorContainer: {
    textAlign: "center",
  },
  errorText: {
    margin: "0 0 8px",
    color: "var(--text-primary)",
    fontWeight: 600,
  },
  errorDetail: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "13px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  badge: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, var(--accent-primary) 0%, #1a5c42 100%)",
    display: "grid",
    placeItems: "center",
    fontSize: "18px",
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  subtitle: {
    margin: 0,
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  confidenceBadge: {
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
  recommendedCard: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    padding: "18px",
    borderRadius: "12px",
    borderWidth: "2px",
    borderStyle: "solid",
    position: "relative",
    overflow: "hidden",
  },
  planHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },
  planBadge: {
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  planName: {
    margin: "4px 0 0",
    fontSize: "16px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  planPrice: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
  },
  priceAmount: {
    fontSize: "24px",
    fontWeight: 700,
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
  },
  pricePeriod: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  alignmentRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  alignmentBadge: {
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "10px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderWidth: "1px",
    borderStyle: "solid",
  },
  reasoning: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.55,
    color: "var(--text-secondary)",
    padding: "10px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  coverageList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  coverageLabel: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  coverageItems: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  coverageItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "var(--text-primary)",
  },
  coverageCheck: {
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontSize: "10px",
    fontWeight: 700,
    flexShrink: 0,
  },
  gapsSection: {
    paddingTop: "8px",
    borderTop: "1px solid var(--border)",
  },
  gapsLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--accent-primary)",
  },
  gapsItems: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  gapItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  gapIcon: {
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    backgroundColor: "rgba(245, 158, 11, 0.15)",
    color: "#d97706",
    display: "grid",
    placeItems: "center",
    fontSize: "12px",
    fontWeight: 700,
    flexShrink: 0,
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "12px",
  },
  detailCard: {
    textAlign: "center",
  },
  detailLabel: {
    margin: "0 0 4px",
    fontSize: "11px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "var(--text-secondary)",
  },
  detailValue: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  suggestionsCard: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  suggestionsLabel: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--accent-primary)",
  },
  suggestionsList: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  suggestionItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  suggestionBullet: {
    color: "var(--accent-primary)",
    fontWeight: 700,
    fontSize: "14px",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "8px",
    borderTop: "1px solid var(--border)",
  },
  closeButton: {
    minWidth: "100px",
  },
  selectButton: {
    minWidth: "140px",
  },
};

export default AIPolicyRecommendation;