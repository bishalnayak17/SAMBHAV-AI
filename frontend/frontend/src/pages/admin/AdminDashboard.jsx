import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Card from "../../components/common/Card";
import PageContainer from "../../components/layout/PageContainer";
import SectionHeader from "../../components/common/SectionHeader";
import Button from "../../components/common/Button";
import api from "../../services/api";
import AIChatAssistant from "../../components/ai/AIChatAssistant";

const EMPTY_METRICS = {
  totalUsers: 0,
  totalPolicies: 0,
  totalClaims: 0,
  approvedClaims: 0,
  rejectedClaims: 0,
  totalPayout: 0,
  totalExposure: 0,
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI Features State
  const [fraudDetection, setFraudDetection] = useState(null);
  const [predictiveRisk, setPredictiveRisk] = useState(null);
  const [fraudAlerts, setFraudAlerts] = useState(null);
  const [aiLoading, setAiLoading] = useState({ fraud: true, predict: true, alerts: true });
  const [aiError, setAiError] = useState({ fraud: "", predict: "", alerts: "" });

  useEffect(() => {
    let mounted = true;

    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get("/admin/metrics");
        const payload =
          res?.data?.data && typeof res.data.data === "object" ? res.data.data : res?.data || {};

        if (res?.data?.success === false) {
          throw new Error(res?.data?.message || "Failed to load admin metrics.");
        }

        if (mounted) {
          setMetrics({
            totalUsers: Number(payload.totalUsers || 0),
            totalPolicies: Number(payload.totalPolicies || 0),
            totalClaims: Number(payload.totalClaims || 0),
            approvedClaims: Number(payload.approvedClaims || 0),
            rejectedClaims: Number(payload.rejectedClaims || 0),
            totalPayout: Number(payload.totalPayout || 0),
            totalExposure: Number(payload.totalExposure || 0),
          });
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to load admin metrics.";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchMetrics();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch AI Fraud Detection
  useEffect(() => {
    let mounted = true;
    const fetchFraud = async () => {
      try {
        setAiLoading(prev => ({ ...prev, fraud: true }));
        const res = await api.get("/admin/fraud-detection");
        if (res?.data?.success === false) throw new Error(res?.data?.message);
        if (mounted) setFraudDetection(res.data);
      } catch (err) {
        if (mounted) setAiError(prev => ({ ...prev, fraud: err.message }));
      } finally {
        if (mounted) setAiLoading(prev => ({ ...prev, fraud: false }));
      }
    };
    fetchFraud();
    return () => { mounted = false; };
  }, []);

  // Fetch AI Predictive Risk
  useEffect(() => {
    let mounted = true;
    const fetchPredict = async () => {
      try {
        setAiLoading(prev => ({ ...prev, predict: true }));
        const res = await api.get("/admin/predict-risk");
        if (res?.data?.success === false) throw new Error(res?.data?.message);
        if (mounted) setPredictiveRisk(res.data);
      } catch (err) {
        if (mounted) setAiError(prev => ({ ...prev, predict: err.message }));
      } finally {
        if (mounted) setAiLoading(prev => ({ ...prev, predict: false }));
      }
    };
    fetchPredict();
    return () => { mounted = false; };
  }, []);

  // Fetch AI Fraud Alerts
  useEffect(() => {
    let mounted = true;
    const fetchAlerts = async () => {
      try {
        setAiLoading(prev => ({ ...prev, alerts: true }));
        const res = await api.get("/admin/fraud-alerts");
        if (res?.data?.success === false) throw new Error(res?.data?.message);
        if (mounted) setFraudAlerts(res.data);
      } catch (err) {
        if (mounted) setAiError(prev => ({ ...prev, alerts: err.message }));
      } finally {
        if (mounted) setAiLoading(prev => ({ ...prev, alerts: false }));
      }
    };
    fetchAlerts();
    return () => { mounted = false; };
  }, []);

  const approvalRate = useMemo(() => {
    if (metrics.totalClaims <= 0) return "0.0";
    return ((metrics.approvedClaims / metrics.totalClaims) * 100).toFixed(1);
  }, [metrics.approvedClaims, metrics.totalClaims]);

  const getTrendColor = (trend) => {
    switch (trend) {
      case "increasing": return "#ef4444";
      case "decreasing": return "#10b981";
      default: return "#6b7280";
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case "increasing": return "↑";
      case "decreasing": return "↓";
      default: return "→";
    }
  };

  return (
    <PageContainer>
      <SectionHeader
        title="Admin Risk Dashboard"
        subtitle="AI-powered operational risk and financial sustainability view."
      />

      {loading ? <p style={styles.message}>Loading admin metrics...</p> : null}
      {error ? <p style={styles.error}>Failed to load metrics</p> : null}

      {!loading && !error ? (
        <>
          {/* Core Metrics */}
          <div style={styles.metricsRow}>
            <MetricCard label="Total Users" value={metrics.totalUsers} />
            <MetricCard label="Total Policies" value={metrics.totalPolicies} />
            <MetricCard label="Total Claims" value={metrics.totalClaims} />
            <MetricCard label="Approved Claims" value={metrics.approvedClaims} />
            <MetricCard label="Rejected Claims" value={metrics.rejectedClaims} />
            <MetricCard label="Approval Rate" value={`${approvalRate}%`} />
            <MetricCard label="Total Payout" value={formatCurrency(metrics.totalPayout)} />
            <MetricCard label="Total Exposure" value={formatCurrency(metrics.totalExposure)} />
          </div>

          {/* AI Fraud Detection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            style={styles.aiSection}
          >
            <div style={styles.aiSectionHeader}>
              <h3 style={styles.aiSectionTitle}>🔍 AI Fraud Detection</h3>
              <span style={{
                ...styles.aiStatusBadge,
                backgroundColor: fraudDetection?.anomaly_score > 0.7
                  ? "rgba(239, 68, 68, 0.1)"
                  : fraudDetection?.anomaly_score > 0.4
                  ? "rgba(245, 158, 11, 0.1)"
                  : "rgba(16, 185, 129, 0.1)",
                color: fraudDetection?.anomaly_score > 0.7
                  ? "#dc2626"
                  : fraudDetection?.anomaly_score > 0.4
                  ? "#d97706"
                  : "#059669"
              }}>
                Anomaly Score: {Math.round((fraudDetection?.anomaly_score || 0) * 100)}%
              </span>
            </div>

            {aiLoading.fraud ? (
              <div style={styles.aiLoading}>Analyzing fraud patterns...</div>
            ) : aiError.fraud ? (
              <div style={styles.aiError}>Failed to load: {aiError.fraud}</div>
            ) : fraudDetection ? (
              <div style={styles.aiGrid}>
                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Patterns Detected</h4>
                  <ul style={styles.aiList}>
                    {fraudDetection.patterns_detected?.length > 0 ? (
                      fraudDetection.patterns_detected.map((p, i) => (
                        <li key={i} style={styles.aiListItem}>{p}</li>
                      ))
                    ) : (
                      <li style={styles.aiListItem}>No significant patterns detected</li>
                    )}
                  </ul>
                </div>

                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Suspicious Claims</h4>
                  <ul style={styles.aiList}>
                    {fraudDetection.suspicious_claims?.length > 0 ? (
                      fraudDetection.suspicious_claims.map((id, i) => (
                        <li key={i} style={styles.aiListItem}>Claim #{id}</li>
                      ))
                    ) : (
                      <li style={styles.aiListItem}>None flagged</li>
                    )}
                  </ul>
                </div>

                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Recommendations</h4>
                  <ul style={styles.aiList}>
                    {fraudDetection.recommendations?.map((r, i) => (
                      <li key={i} style={styles.aiListItem}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Risk Trend</h4>
                  <div style={styles.trendDisplay}>
                    <span style={{ color: getTrendColor(fraudDetection.risk_trend) }}>
                      {getTrendIcon(fraudDetection.risk_trend)} {fraudDetection.risk_trend?.toUpperCase()}
                    </span>
                    <span style={styles.trendConfidence}>
                      Confidence: {Math.round((fraudDetection.confidence || 0) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>

          {/* AI Predictive Risk Analytics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            style={styles.aiSection}
          >
            <div style={styles.aiSectionHeader}>
              <h3 style={styles.aiSectionTitle}>📈 AI Predictive Risk Analytics</h3>
              <span style={{
                ...styles.aiStatusBadge,
                backgroundColor: predictiveRisk?.alert_threshold_breach
                  ? "rgba(239, 68, 68, 0.1)"
                  : "rgba(16, 185, 129, 0.1)",
                color: predictiveRisk?.alert_threshold_breach ? "#dc2626" : "#059669"
              }}>
                Predicted Score: {predictiveRisk?.predicted_risk_score || 50}
              </span>
            </div>

            {aiLoading.predict ? (
              <div style={styles.aiLoading}>Generating risk forecast...</div>
            ) : aiError.predict ? (
              <div style={styles.aiError}>Failed to load: {aiError.predict}</div>
            ) : predictiveRisk ? (
              <div style={styles.aiGrid}>
                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Key Risk Drivers</h4>
                  <ul style={styles.aiList}>
                    {predictiveRisk.key_drivers?.map((d, i) => (
                      <li key={i} style={styles.aiListItem}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>4-Week Forecast</h4>
                  <div style={styles.forecastContainer}>
                    {predictiveRisk.risk_forecast?.map((f, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} style={styles.forecastItem}>
                        <span style={styles.forecastPeriod}>{f.period}</span>
                        <span style={styles.forecastScore}>{f.score}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Trend Direction</h4>
                  <div style={styles.trendDisplay}>
                    <span style={{ color: getTrendColor(predictiveRisk.trend_direction) }}>
                      {getTrendIcon(predictiveRisk.trend_direction)} {predictiveRisk.trend_direction?.toUpperCase()}
                    </span>
                    <span style={styles.trendConfidence}>
                      Confidence: {Math.round((predictiveRisk.confidence || 0) * 100)}%
                    </span>
                  </div>
                </div>

                <div style={styles.aiCard}>
                  <h4 style={styles.aiCardTitle}>Alert Status</h4>
                  <div style={{
                    ...styles.alertBadge,
                    backgroundColor: predictiveRisk.alert_threshold_breach
                      ? "rgba(239, 68, 68, 0.1)"
                      : "rgba(16, 185, 129, 0.1)",
                    color: predictiveRisk.alert_threshold_breach ? "#dc2626" : "#059669",
                    borderColor: predictiveRisk.alert_threshold_breach ? "#ef4444" : "#10b981"
                  }}>
                    {predictiveRisk.alert_threshold_breach
                      ? "⚠️ THRESHOLD BREACH PREDICTED"
                      : "✅ Within Normal Range"}
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>

          {/* AI Fraud Alerts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            style={styles.aiSection}
          >
            <div style={styles.aiSectionHeader}>
              <h3 style={styles.aiSectionTitle}>🚨 AI Fraud Alerts</h3>
              <span style={{
                ...styles.aiStatusBadge,
                backgroundColor: (fraudAlerts?.count || 0) > 5
                  ? "rgba(239, 68, 68, 0.1)"
                  : (fraudAlerts?.count || 0) > 0
                  ? "rgba(245, 158, 11, 0.1)"
                  : "rgba(16, 185, 129, 0.1)",
                color: (fraudAlerts?.count || 0) > 5
                  ? "#dc2626"
                  : (fraudAlerts?.count || 0) > 0
                  ? "#d97706"
                  : "#059669"
              }}>
                {fraudAlerts?.count || 0} Active Alerts
              </span>
            </div>

            {aiLoading.alerts ? (
              <div style={styles.aiLoading}>Checking for fraud alerts...</div>
            ) : aiError.alerts ? (
              <div style={styles.aiError}>Failed to load: {aiError.alerts}</div>
            ) : fraudAlerts ? (
              <div style={styles.alertsContainer}>
                {fraudAlerts.alerts?.length > 0 ? (
                  fraudAlerts.alerts.map((alert, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{
                        ...styles.alertCard,
                        borderLeftColor:
                          alert.risk_level === "high"
                            ? "#ef4444"
                            : alert.risk_level === "medium"
                            ? "#f59e0b"
                            : "#3b82f6"
                      }}
                    >
                      <div style={styles.alertHeader}>
                        <span style={{
                          ...styles.alertRiskBadge,
                          backgroundColor:
                            alert.risk_level === "high"
                              ? "rgba(239, 68, 68, 0.1)"
                              : alert.risk_level === "medium"
                              ? "rgba(245, 158, 11, 0.1)"
                              : "rgba(59, 130, 246, 0.1)",
                          color:
                            alert.risk_level === "high"
                              ? "#dc2626"
                              : alert.risk_level === "medium"
                              ? "#d97706"
                              : "#2563eb"
                        }}>
                          {alert.risk_level.toUpperCase()}
                        </span>
                        <span style={styles.alertReason}>{alert.reason}</span>
                      </div>
                      <div style={styles.alertDetails}>
                        <span>Claim #{alert.claim_id}</span>
                        <span>User #{alert.user_id}</span>
                        <span>₹{Number(alert.amount).toLocaleString()}</span>
                        <span>{alert.incident_type.replace("_", " ")}</span>
                        <span>{new Date(alert.created_at).toLocaleDateString()}</span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div style={styles.noAlerts}>
                    ✅ No active fraud alerts
                  </div>
                )}
              </div>
            ) : null}
          </motion.div>
        </>
      ) : null}

      {/* AI Chat Assistant */}
      <AIChatAssistant userContext={{ role: "admin" }} />
    </PageContainer>
  );
};

const MetricCard = ({ label, value }) => (
  <Card variant="elevated" padding="lg" style={styles.metricCard}>
    <p style={styles.metricLabel}>{label}</p>
    <p style={styles.metricValue}>{value}</p>
  </Card>
);

const styles = {
  message: {
    color: "var(--text-secondary)",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
  },
  metricsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  metricCard: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    borderLeft: "3px solid var(--accent-primary)",
    minHeight: "140px",
  },
  metricLabel: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  metricValue: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "clamp(2rem, 3.4vw, 2.9rem)",
    fontWeight: 700,
    lineHeight: 1.05,
    fontFamily: '"Playfair Display", serif',
  },
  // AI Section Styles
  aiSection: {
    marginTop: "24px",
    padding: "20px",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    boxShadow: "var(--shadow-soft)",
  },
  aiSectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid var(--border)",
  },
  aiSectionTitle: {
    margin: 0,
    fontSize: "1.2rem",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  aiStatusBadge: {
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderWidth: "1px",
    borderStyle: "solid",
    whiteSpace: "nowrap",
  },
  aiLoading: {
    padding: "20px",
    textAlign: "center",
    color: "var(--text-secondary)",
  },
  aiError: {
    padding: "12px",
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    color: "#dc2626",
    fontSize: "13px",
  },
  aiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
  },
  aiCard: {
    padding: "16px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
  },
  aiCardTitle: {
    margin: "0 0 12px",
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--accent-primary)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  aiList: {
    margin: 0,
    paddingLeft: "18px",
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  aiListItem: {
    margin: 0,
    fontSize: "13px",
    color: "var(--text-primary)",
    lineHeight: 1.5,
    paddingLeft: "8px",
    borderLeft: "2px solid var(--accent-primary)",
  },
  trendDisplay: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  trendConfidence: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  forecastContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  forecastItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 12px",
    backgroundColor: "var(--surface)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  forecastPeriod: {
    fontSize: "13px",
    color: "var(--text-secondary)",
    fontWeight: 500,
  },
  forecastScore: {
    fontSize: "16px",
    fontWeight: 700,
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
  },
  alertBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    borderWidth: "1px",
    borderStyle: "solid",
  },
  alertsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  alertCard: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "16px",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    borderLeftWidth: "4px",
    borderLeftStyle: "solid",
  },
  alertHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },
  alertRiskBadge: {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  alertReason: {
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  alertDetails: {
    display: "flex",
    flexWrap: "wrap",
    gap: "16px",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  noAlerts: {
    padding: "20px",
    textAlign: "center",
    color: "var(--text-secondary)",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
};

export default AdminDashboard;
