import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../common/Card";
import Button from "../common/Button";
import api from "../../services/api";

const AIClaimAnalysis = ({ claimId, onClose, claimData }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!claimId) return;

    let mounted = true;

    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.post("/ai/analyze-claim", { claimId });

        if (res?.data?.success === false) {
          throw new Error(res?.data?.message || "Analysis failed");
        }

        if (mounted) {
          setAnalysis(res.data);
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to analyze claim";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchAnalysis();
    return () => { mounted = false; };
  }, [claimId]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent": return { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626", border: "rgba(239, 68, 68, 0.3)" };
      case "high": return { bg: "rgba(249, 115, 22, 0.1)", text: "#ea580c", border: "rgba(249, 115, 22, 0.3)" };
      case "standard": return { bg: "rgba(59, 130, 246, 0.1)", text: "#2563eb", border: "rgba(59, 130, 246, 0.3)" };
      case "low": return { bg: "rgba(16, 185, 129, 0.1)", text: "#059669", border: "rgba(16, 185, 129, 0.3)" };
      default: return { bg: "var(--surface-alt)", text: "var(--text-secondary)", border: "var(--border)" };
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case "approve": return { bg: "rgba(16, 185, 129, 0.1)", text: "#059669" };
      case "investigate": return { bg: "rgba(245, 158, 11, 0.1)", text: "#d97706" };
      case "reject": return { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626" };
      case "escalate": return { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626" };
      default: return { bg: "var(--surface-alt)", text: "var(--text-secondary)" };
    }
  };

  if (loading) {
    return (
      <Card variant="elevated" padding="lg" style={styles.container}>
        <div style={styles.loading}>
          <div style={styles.spinner} aria-hidden="true" />
          <p>Analyzing claim with AI...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="subtle" padding="lg" style={styles.errorContainer}>
        <p style={styles.errorText}>Analysis unavailable</p>
        <p style={styles.errorDetail}>{error}</p>
      </Card>
    );
  }

  if (!analysis) return null;

  const priorityStyle = getPriorityColor(analysis.priority);
  const actionStyle = getActionColor(analysis.recommended_action);

  // DBS health band (when the analysis is DBS-aware).
  const dbsScore = analysis.dbs_score ?? claimData?.dbsScore;
  const dbsBand = analysis.dbs_band;
  let dbsStyle = { bg: "var(--surface-alt)", color: "var(--text-secondary)", label: "DBS UNKNOWN" };
  if (dbsScore !== undefined && dbsScore !== null) {
    if (dbsBand === "strong" || dbsScore >= 80)
      dbsStyle = { bg: "rgba(16,185,129,0.12)", color: "#059669", label: "DBS STRONG" };
    else if (dbsBand === "fair" || dbsScore >= 60)
      dbsStyle = { bg: "rgba(241,196,15,0.14)", color: "#b45309", label: "DBS ADEQUATE" };
    else if (dbsBand === "weak" || dbsScore >= 40)
      dbsStyle = { bg: "rgba(249,115,22,0.14)", color: "#ea580c", label: "DBS LOW" };
    else
      dbsStyle = { bg: "rgba(239,68,68,0.14)", color: "#dc2626", label: "DBS CRITICAL" };
  }

  return (
    <Card variant="elevated" padding="lg" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>AI Claim Analysis</h3>
        <div style={styles.headerBadges}>
          {dbsScore !== undefined && dbsScore !== null ? (
            <span style={{ ...styles.priorityBadge, ...dbsStyle, backgroundColor: dbsStyle.bg, color: dbsStyle.color, borderColor: dbsStyle.color }}>
              {dbsStyle.label} · {dbsScore}
            </span>
          ) : null}
          <span style={{
            ...styles.priorityBadge,
            backgroundColor: priorityStyle.bg,
            color: priorityStyle.text,
            borderColor: priorityStyle.border
          }}>
            {analysis.priority?.toUpperCase() || "STANDARD"} PRIORITY
          </span>
        </div>
      </div>

      {/* Fraud Probability */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionIcon} aria-hidden="true">🔍</span>
          <h4 style={styles.sectionTitle}>Fraud Probability</h4>
        </div>
        <div style={styles.probabilityContainer}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.round((analysis.fraud_probability || 0) * 100)}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            style={styles.probabilityBar}
          >
            <span style={styles.probabilityLabel}>
              {Math.round((analysis.fraud_probability || 0) * 100)}%
            </span>
          </motion.div>
          <p style={styles.probabilityDesc}>
            Confidence: {Math.round((analysis.confidence || 0) * 100)}%
          </p>
        </div>
      </div>

      {/* Recommended Action */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionIcon} aria-hidden="true">🎯</span>
          <h4 style={styles.sectionTitle}>Recommended Action</h4>
        </div>
        <div style={{
          ...styles.actionBadge,
          backgroundColor: actionStyle.bg,
          color: actionStyle.text
        }}>
          {analysis.recommended_action?.toUpperCase() || "INVESTIGATE"}
        </div>
        <p style={styles.summary}>{analysis.summary}</p>
      </div>

      {/* Red Flags */}
      {analysis.red_flags && analysis.red_flags.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionIcon} aria-hidden="true">🚩</span>
            <h4 style={styles.sectionTitle}>Red Flags Detected</h4>
          </div>
          <ul style={styles.flagsList}>
            {analysis.red_flags.map((flag, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} style={styles.flagItem}>
                <span style={styles.flagBullet} aria-hidden="true">⚠</span>
                <span>{flag}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {/* Investigation Steps */}
      {analysis.investigation_steps && analysis.investigation_steps.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionIcon} aria-hidden="true">📋</span>
            <h4 style={styles.sectionTitle}>Investigation Steps</h4>
          </div>
          <ol style={styles.stepsList}>
            {analysis.investigation_steps.map((step, i) => (
              <motion.li key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} style={styles.stepItem}>
                <span style={styles.stepNumber}>{i + 1}</span>
                <span>{step}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      )}

      {/* Coverage Validation */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionIcon} aria-hidden="true">{analysis.coverage_valid ? "✅" : "❌"}</span>
          <h4 style={styles.sectionTitle}>Coverage Validation</h4>
        </div>
        <div style={{
          ...styles.coverageBadge,
          backgroundColor: analysis.coverage_valid
            ? "rgba(16, 185, 129, 0.1)"
            : "rgba(239, 68, 68, 0.1)",
          color: analysis.coverage_valid ? "#059669" : "#dc2626"
        }}>
          {analysis.coverage_valid ? "COVERED" : "NOT COVERED"}
        </div>
      </div>

      {onClose && (
        <Button variant="ghost" onClick={onClose} style={styles.closeButton}>
          Close Analysis
        </Button>
      )}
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
    marginBottom: "8px",
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  priorityBadge: {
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
  headerBadges: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "14px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "10px",
    border: "1px solid var(--border)",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  sectionIcon: {
    fontSize: "18px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  probabilityContainer: {
    position: "relative",
  },
  probabilityBar: {
    height: "28px",
    borderRadius: "14px",
    background: "linear-gradient(90deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)",
    display: "flex",
    alignItems: "center",
    paddingLeft: "12px",
    fontSize: "13px",
    fontWeight: 700,
    color: "#fff",
    textShadow: "0 1px 2px rgba(0,0,0,0.2)",
  },
  probabilityLabel: {
    color: "#fff",
  },
  probabilityDesc: {
    margin: "8px 0 0",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  actionBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  summary: {
    margin: "8px 0 0",
    fontSize: "13px",
    color: "var(--text-secondary)",
    lineHeight: 1.5,
  },
  flagsList: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  flagItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    fontSize: "13px",
    color: "var(--text-primary)",
    lineHeight: 1.5,
  },
  flagBullet: {
    color: "#ef4444",
    fontWeight: 700,
    flexShrink: 0,
  },
  stepsList: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  stepItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    fontSize: "13px",
    color: "var(--text-primary)",
    lineHeight: 1.5,
  },
  stepNumber: {
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontSize: "11px",
    fontWeight: 700,
    flexShrink: 0,
    marginTop: "2px",
  },
  coverageBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  closeButton: {
    marginTop: "4px",
    alignSelf: "flex-start",
  },
};

export default AIClaimAnalysis;