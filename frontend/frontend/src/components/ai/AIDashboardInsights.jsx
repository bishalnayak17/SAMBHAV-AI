import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../common/Card";
import api from "../../services/api";

const AIDashboardInsights = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchInsights = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/user/dashboard-insights");

        if (res?.data?.success === false) {
          throw new Error(res?.data?.message || "Failed to load insights");
        }

        if (mounted) {
          setInsights(res.data?.data || null);
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to load AI insights";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchInsights();
    return () => {
      mounted = false;
    };
  }, []);

  const getInsightIcon = (type) => {
    switch (type) {
      case "success": return "✅";
      case "warning": return "⚠️";
      case "alert": return "🚨";
      case "info": return "ℹ️";
      default: return "💡";
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case "success": return { bg: "rgba(16, 185, 129, 0.1)", border: "rgba(16, 185, 129, 0.3)", text: "#059669" };
      case "warning": return { bg: "rgba(245, 158, 11, 0.1)", border: "rgba(245, 158, 11, 0.3)", text: "#d97706" };
      case "alert": return { bg: "rgba(239, 68, 68, 0.1)", border: "rgba(239, 68, 68, 0.3)", text: "#dc2626" };
      case "info": return { bg: "rgba(59, 130, 246, 0.1)", border: "rgba(59, 130, 246, 0.3)", text: "#2563eb" };
      default: return { bg: "rgba(31, 77, 58, 0.1)", border: "rgba(31, 77, 58, 0.3)", text: "var(--accent-primary)" };
    }
  };

  if (loading) {
    return (
      <Card variant="elevated" padding="lg" style={styles.skeletonCard}>
        <div style={styles.skeletonRow}>
          <div style={styles.skeletonItem} />
          <div style={styles.skeletonItem} />
        </div>
        <div style={styles.skeletonRow}>
          <div style={styles.skeletonItem} />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="subtle" padding="lg" style={styles.errorCard}>
        <p style={styles.errorText}>Unable to load AI insights</p>
        <p style={styles.errorDetail}>{error}</p>
      </Card>
    );
  }

  if (!insights) {
    return null;
  }

  return (
    <div style={styles.container}>
      {/* Health Score Header */}
      <Card variant="elevated" padding="lg" style={styles.healthCard}>
        <div style={styles.healthHeader}>
          <div>
            <p style={styles.healthLabel}>AI Protection Health</p>
            <div style={styles.healthScoreWrapper}>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5, type: "spring", stiffness: 200 }}
                style={styles.healthScore}
              >
                {insights.health_score || 70}
              </motion.div>
              <p style={styles.healthTrend}>
                <span style={{
                  ...styles.trendDot,
                  backgroundColor:
                    insights.trend === "improving" ? "#10b981" :
                    insights.trend === "declining" ? "#ef4444" : "#6b7280"
                }} />
                {insights.trend === "improving" ? "Improving" :
                 insights.trend === "declining" ? "Needs attention" : "Stable"}
              </p>
            </div>
          </div>
          <div style={styles.healthVisual}>
            <div
              style={{
                ...styles.healthRing,
                background: `conic-gradient(var(--accent-primary) ${(insights.health_score || 70) * 3.6}deg, var(--border) 0deg)`
              }}
            >
              <div style={styles.healthRingInner} />
            </div>
          </div>
        </div>

        {insights.priority_actions && insights.priority_actions.length > 0 && (
          <div style={styles.priorityActions}>
            <p style={styles.priorityLabel}>Priority Actions</p>
            <ul style={styles.priorityList}>
              {insights.priority_actions.slice(0, 3).map((action, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }} style={styles.priorityItem}>
                  <span style={styles.priorityBullet} aria-hidden="true">→</span>
                  <span>{action}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Insights Cards */}
      {insights.insights && insights.insights.length > 0 && (
        <div style={styles.insightsGrid}>
          {insights.insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.08, duration: 0.3 }}
            >
              <Card variant="subtle" padding="md" style={{ ...styles.insightCard, borderLeftColor: getInsightColor(insight.type).text }}>
                <div style={styles.insightHeader}>
                  <span style={{ fontSize: "20px", lineHeight: 1 }} aria-hidden="true">{getInsightIcon(insight.type)}</span>
                  <div style={styles.insightTitleWrapper}>
                    <p style={{
                      ...styles.insightTitle,
                      color: getInsightColor(insight.type).text
                    }}>
                      {insight.title}
                    </p>
                    <span style={{
                      ...styles.insightType,
                      backgroundColor: getInsightColor(insight.type).bg,
                      color: getInsightColor(insight.type).text,
                      borderColor: getInsightColor(insight.type).border
                    }}>
                      {insight.type}
                    </span>
                  </div>
                </div>
                <p style={styles.insightMessage}>{insight.message}</p>
                {insight.action && insight.action_url && (
                  <a href={insight.action_url} style={styles.insightAction}>
                    {insight.action} →
                  </a>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  skeletonCard: {
    minHeight: "200px",
  },
  skeletonRow: {
    display: "flex",
    gap: "16px",
    marginBottom: "16px",
  },
  skeletonItem: {
    flex: 1,
    height: "24px",
    borderRadius: "8px",
    background: "linear-gradient(90deg, var(--surface-alt) 25%, var(--border) 50%, var(--surface-alt) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite",
  },
  errorCard: {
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
  healthCard: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  healthHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
  },
  healthLabel: {
    margin: "0 0 4px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "var(--text-secondary)",
  },
  healthScoreWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  healthScore: {
    fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
    fontWeight: 700,
    lineHeight: 1,
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
  },
  healthTrend: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    margin: 0,
    fontSize: "13px",
    fontWeight: 500,
  },
  trendDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  healthVisual: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  healthRing: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
  },
  healthRingInner: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "var(--surface)",
  },
  priorityActions: {
    paddingTop: "8px",
    borderTop: "1px solid var(--border)",
  },
  priorityLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--accent-primary)",
  },
  priorityList: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  priorityItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "var(--text-secondary)",
    lineHeight: 1.4,
  },
  priorityBullet: {
    color: "var(--accent-primary)",
    fontWeight: 700,
    fontSize: "14px",
  },
  insightsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "12px",
  },
  insightCard: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    borderLeftWidth: "4px",
    borderLeftStyle: "solid",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  insightHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
  },
  insightTitleWrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  insightTitle: {
    margin: 0,
    fontSize: "15px",
    fontWeight: 600,
    lineHeight: 1.3,
  },
  insightType: {
    alignSelf: "flex-start",
    fontSize: "10px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    padding: "2px 8px",
    borderRadius: "999px",
    borderWidth: "1px",
    borderStyle: "solid",
  },
  insightMessage: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.55,
    color: "var(--text-secondary)",
  },
  insightAction: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    marginTop: "4px",
    padding: "6px 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(31, 77, 58, 0.1)",
    color: "var(--accent-primary)",
    fontSize: "12px",
    fontWeight: 600,
    textDecoration: "none",
    width: "fit-content",
    transition: "background-color 0.2s ease",
  },
};

export default AIDashboardInsights;