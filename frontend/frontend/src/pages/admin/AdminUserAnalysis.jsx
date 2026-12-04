import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import PageContainer from "../../components/layout/PageContainer";
import SectionHeader from "../../components/common/SectionHeader";
import api from "../../services/api";

const AdminUserAnalysis = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const numericUserId = Number(userId);

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
      setError("Invalid user ID");
      setLoading(false);
      return;
    }

    let mounted = true;

    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get(`/admin/user-analysis/${numericUserId}`);

        if (res?.data?.success === false) {
          throw new Error(res?.data?.message || "Failed to load user analysis.");
        }

        if (mounted) {
          setAnalysis(res.data);
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to load user analysis.";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchAnalysis();
    return () => { mounted = false; };
  }, [numericUserId]);

  const getRiskColor = (level) => {
    switch (level) {
      case "high": return { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626", border: "rgba(239, 68, 68, 0.3)" };
      case "medium": return { bg: "rgba(245, 158, 11, 0.1)", text: "#d97706", border: "rgba(245, 158, 11, 0.3)" };
      case "low": return { bg: "rgba(16, 185, 129, 0.1)", text: "#059669", border: "rgba(16, 185, 129, 0.3)" };
      default: return { bg: "var(--surface-alt)", text: "var(--text-secondary)", border: "var(--border)" };
    }
  };

  const formatCurrency = (value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return "₹-";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(numeric);
  };

  if (loading) {
    return (
      <PageContainer>
        <SectionHeader title="User Analysis" subtitle="Loading AI-powered user profile analysis..." />
        <Card variant="elevated" padding="lg" style={styles.loadingCard}>
          <div style={styles.loading}>
            <div style={styles.spinner} aria-hidden="true" />
            <p>AI is analyzing user profile...</p>
          </div>
        </Card>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <SectionHeader title="User Analysis" subtitle="Unable to load analysis." />
        <Card variant="subtle" padding="lg" style={styles.errorCard}>
          <p style={styles.errorText}>{error}</p>
          <Button variant="ghost" onClick={() => navigate("/admin/users")} style={styles.backButton}>
            Back to Users
          </Button>
        </Card>
      </PageContainer>
    );
  }

  if (!analysis) return null;

  const user = analysis.user;
  const risk = analysis.risk_assessment;
  const policyRec = analysis.policy_recommendation;
  const insights = analysis.dashboard_insights;
  const summary = analysis.summary;

  const riskColor = getRiskColor(risk?.risk_level);

  return (
    <PageContainer>
      <SectionHeader
        title="AI User Analysis"
        subtitle={`Comprehensive AI-powered analysis for ${user.name}`}
      />

      {/* User Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={styles.headerCard}
      >
        <Card variant="elevated" padding="lg" style={styles.userHeader}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user.name?.charAt(0).toUpperCase() || "U"}</div>
            <div>
              <h2 style={styles.userName}>{user.name}</h2>
              <p style={styles.userEmail}>{user.email}</p>
              <div style={styles.userMeta}>
                <span style={styles.metaItem}>User ID: {user.id}</span>
                <span style={styles.metaItem}>Role: {user.role}</span>
                <span style={styles.metaItem}>Member since: {new Date(user.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <div style={styles.userRisk}>
            <span style={{
              ...styles.riskBadge,
              backgroundColor: riskColor.bg,
              color: riskColor.text,
              borderColor: riskColor.border
            }}>
              Risk Level: {risk?.risk_level?.toUpperCase() || "UNKNOWN"}
            </span>
            <p style={styles.riskScore}>Risk Score: {risk?.risk_score || 0}/100</p>
          </div>
        </Card>
      </motion.div>

      {/* Summary Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
        style={styles.summaryGrid}
      >
        <SummaryCard label="Policies" value={summary.policies} icon="📋" />
        <SummaryCard label="Total Claims" value={summary.claims} icon="📝" />
        <SummaryCard label="DBS Score" value={summary.dbs_score} icon="🛡️" suffix="/100" />
        <SummaryCard label="Total Claim Amount" value={formatCurrency(summary.total_claim_amount)} icon="💰" />
        <SummaryCard label="Receipts" value={summary.receipts} icon="🧾" />
        <SummaryCard label="Current Risk" value={summary.risk_score || 0} icon="⚠️" suffix="/100" />
      </motion.div>

      {/* AI Risk Assessment */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        style={styles.section}
      >
        <h3 style={styles.sectionTitle}>🔍 AI Risk Assessment</h3>
        <Card variant="elevated" padding="lg" style={styles.analysisCard}>
          <div style={styles.analysisHeader}>
            <div style={{
              ...styles.riskIndicator,
              backgroundColor: riskColor.bg,
              borderColor: riskColor.border
            }}>
              <span style={{ color: riskColor.text, fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, fontFamily: '"Playfair Display", serif' }}>
                {risk?.risk_score || 0}
              </span>
              <p style={{ margin: "4px 0 0", color: riskColor.text, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "12px" }}>
                {risk?.risk_level?.toUpperCase()} RISK
              </p>
            </div>
            <div style={styles.analysisContent}>
              <p style={styles.analysisExplanation}>{risk?.explanation}</p>
              {risk?.risk_factors && risk.risk_factors.length > 0 && (
                <div style={styles.factors}>
                  <p style={styles.factorsLabel}>Key Risk Factors</p>
                  <ul style={styles.factorsList}>
                    {risk.risk_factors.map((factor, i) => (
                      <li key={i} style={styles.factorItem}>
                        <span style={styles.factorBullet} aria-hidden="true">•</span>
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {risk?.recommendations && risk.recommendations.length > 0 && (
                <div style={styles.recommendations}>
                  <p style={styles.factorsLabel}>AI Recommendations</p>
                  <ul style={styles.factorsList}>
                    {risk.recommendations.map((rec, i) => (
                      <li key={i} style={styles.factorItem}>
                        <span style={styles.factorBullet} aria-hidden="true">→</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p style={styles.confidence}>Confidence: {Math.round((risk?.confidence || 0) * 100)}% • Source: {risk?.source === "gemini" ? "🧠 AI" : "⚡ Local"}</p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* AI Policy Recommendation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.3 }}
        style={styles.section}
      >
        <h3 style={styles.sectionTitle}>📋 AI Policy Recommendation</h3>
        <Card variant="elevated" padding="lg" style={styles.analysisCard}>
          <div style={styles.recommendationHeader}>
            <div>
              <span style={{
                ...styles.planBadge,
                backgroundColor: policyRec?.recommended_plan === "advanced" ? "#1a5c42" : "var(--accent-primary)"
              }}>
                {policyRec?.recommended_plan === "advanced" ? "ADVANCED" : "BASIC"} PLAN
              </span>
              <p style={styles.recommendationReasoning}>{policyRec?.reasoning}</p>
            </div>
            <div style={{
              ...styles.alignmentBadge,
              backgroundColor: getRiskColor(policyRec?.risk_alignment).bg,
              color: getRiskColor(policyRec?.risk_alignment).text,
              borderColor: getRiskColor(policyRec?.risk_alignment).border
            }}>
              {policyRec?.risk_alignment?.toUpperCase()} ALIGNMENT
            </div>
          </div>

          {policyRec?.coverage_gaps && policyRec.coverage_gaps.length > 0 && (
            <div style={styles.gaps}>
              <p style={styles.gapsLabel}>Coverage Gaps to Consider</p>
              <ul style={styles.gapsList}>
                {policyRec.coverage_gaps.map((gap, i) => (
                  <li key={i} style={styles.gapItem}>
                    <span style={styles.gapIcon} aria-hidden="true">+</span>
                    {gap}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {policyRec?.additional_suggestions && policyRec.additional_suggestions.length > 0 && (
            <div style={styles.suggestions}>
              <p style={styles.suggestionsLabel}>Additional Suggestions</p>
              <ul style={styles.gapsList}>
                {policyRec.additional_suggestions.map((sugg, i) => (
                  <li key={i} style={styles.gapItem}>
                    <span style={styles.gapIcon} aria-hidden="true">→</span>
                    {sugg}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p style={styles.confidence}>Confidence: {Math.round((policyRec?.confidence || 0) * 100)}% • Source: {policyRec?.source === "gemini" ? "🧠 AI" : "⚡ Local"}</p>
        </Card>
      </motion.div>

      {/* AI Dashboard Insights */}
      {insights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.3 }}
          style={styles.section}
        >
          <h3 style={styles.sectionTitle}>💡 AI Dashboard Insights</h3>
          <div style={styles.insightsGrid}>
            {insights.insights?.map((insight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <InsightCard insight={insight} />
              </motion.div>
            ))}
          </div>

          {insights.priority_actions && insights.priority_actions.length > 0 && (
            <Card variant="subtle" padding="md" style={styles.priorityCard}>
              <p style={styles.priorityLabel}>Priority Actions</p>
              <ul style={styles.priorityList}>
                {insights.priority_actions.map((action, i) => (
                  <li key={i} style={styles.priorityItem}>
                    <span style={styles.priorityBullet} aria-hidden="true">→</span>
                    {action}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </motion.div>
      )}

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.3 }}
        style={styles.actions}
      >
        <Button variant="ghost" onClick={() => navigate("/admin/users")} style={styles.backButton}>
          Back to Users
        </Button>
        <Button variant="primary" onClick={() => window.open(`/admin/user-analysis/${numericUserId}`, '_blank')}>
          Open Full Analysis
        </Button>
      </motion.div>
    </PageContainer>
  );
};

const SummaryCard = ({ label, value, icon, suffix = "" }) => (
  <Card variant="elevated" padding="lg" style={styles.summaryCard}>
    <div style={styles.summaryIcon} aria-hidden="true">{icon}</div>
    <div>
      <p style={styles.summaryLabel}>{label}</p>
      <p style={styles.summaryValue}>
        {value}
        <span style={styles.summarySuffix}>{suffix}</span>
      </p>
    </div>
  </Card>
);

const InsightCard = ({ insight }) => {
  const colors = {
    success: { bg: "rgba(16, 185, 129, 0.1)", text: "#059669", border: "rgba(16, 185, 129, 0.3)" },
    warning: { bg: "rgba(245, 158, 11, 0.1)", text: "#d97706", border: "rgba(245, 158, 11, 0.3)" },
    alert: { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626", border: "rgba(239, 68, 68, 0.3)" },
    info: { bg: "rgba(59, 130, 246, 0.1)", text: "#2563eb", border: "rgba(59, 130, 246, 0.3)" }
  };
  const c = colors[insight.type] || colors.info;
  const icons = { success: "✅", warning: "⚠️", alert: "🚨", info: "ℹ️" };

  return (
    <Card variant="subtle" padding="md" style={{ ...styles.insightCard, borderLeftColor: c.text }}>
      <div style={styles.insightHeader}>
        <span style={styles.insightIcon} aria-hidden="true">{icons[insight.type] || "💡"}</span>
        <div style={styles.insightTitleWrapper}>
          <p style={{ ...styles.insightTitle, color: c.text }}>{insight.title}</p>
          <span style={{
            ...styles.insightType,
            backgroundColor: c.bg,
            color: c.text,
            borderColor: c.border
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
  );
};

const styles = {
  loadingCard: {
    textAlign: "center",
    minHeight: "200px",
  },
  loading: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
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
  errorCard: {
    textAlign: "center",
  },
  errorText: {
    margin: "0 0 16px",
    color: "#dc2626",
  },
  backButton: {
    marginTop: "8px",
  },
  headerCard: {
    marginBottom: "24px",
  },
  userHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  avatar: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--accent-primary) 0%, #1a5c42 100%)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontSize: "22px",
    fontWeight: 700,
  },
  userName: {
    margin: "0 0 4px",
    fontSize: "1.25rem",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  userEmail: {
    margin: "0 0 8px",
    fontSize: "14px",
    color: "var(--text-secondary)",
  },
  userMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "16px",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  metaItem: {
    fontSize: "12px",
  },
  userRisk: {
    textAlign: "right",
    minWidth: "180px",
  },
  riskBadge: {
    display: "inline-block",
    padding: "8px 16px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderWidth: "1px",
    borderStyle: "solid",
    marginBottom: "8px",
  },
  riskScore: {
    margin: 0,
    fontSize: "14px",
    color: "var(--text-secondary)",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
  },
  summaryCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    textAlign: "left",
  },
  summaryIcon: {
    fontSize: "24px",
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    backgroundColor: "rgba(31, 77, 58, 0.1)",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
  },
  summaryLabel: {
    margin: "0 0 2px",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--text-secondary)",
  },
  summaryValue: {
    margin: 0,
    fontSize: "1.5rem",
    fontWeight: 700,
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
    lineHeight: 1.1,
  },
  summarySuffix: {
    fontSize: "12px",
    fontWeight: 400,
    color: "var(--text-secondary)",
  },
  section: {
    marginBottom: "24px",
  },
  sectionTitle: {
    margin: "0 0 16px",
    fontSize: "1.15rem",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  analysisCard: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  analysisHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap",
  },
  riskIndicator: {
    padding: "20px 28px",
    borderRadius: "16px",
    borderWidth: "2px",
    borderStyle: "solid",
    textAlign: "center",
    minWidth: "120px",
  },
  analysisContent: {
    flex: 1,
    minWidth: "280px",
  },
  analysisExplanation: {
    margin: "0 0 16px",
    fontSize: "14px",
    lineHeight: 1.6,
    color: "var(--text-primary)",
    padding: "12px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  factors: {
    marginBottom: "12px",
  },
  factorsLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--accent-primary)",
  },
  factorsList: {
    margin: 0,
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  factorItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    fontSize: "13px",
    color: "var(--text-primary)",
    lineHeight: 1.5,
  },
  factorBullet: {
    color: "var(--accent-primary)",
    fontWeight: 700,
    flexShrink: 0,
  },
  recommendations: {
    marginBottom: "12px",
  },
  confidence: {
    margin: 0,
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontStyle: "italic",
  },
  recommendationHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "16px",
  },
  planBadge: {
    display: "inline-block",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#fff",
  },
  recommendationReasoning: {
    margin: "8px 0 0",
    fontSize: "13px",
    lineHeight: 1.55,
    color: "var(--text-secondary)",
  },
  alignmentBadge: {
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderWidth: "1px",
    borderStyle: "solid",
    whiteSpace: "nowrap",
  },
  gaps: {
    marginBottom: "12px",
  },
  gapsLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--accent-primary)",
  },
  gapsList: {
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
  suggestions: {
    marginBottom: "12px",
  },
  suggestionsLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--accent-primary)",
  },
  insightCard: {
    borderLeftWidth: "4px",
    borderLeftStyle: "solid",
  },
  insightHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    marginBottom: "8px",
  },
  insightIcon: {
    fontSize: "20px",
    flexShrink: 0,
  },
  insightTitleWrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  insightTitle: {
    margin: 0,
    fontSize: "14px",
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
    margin: "0 0 8px",
    fontSize: "13px",
    lineHeight: 1.55,
    color: "var(--text-secondary)",
  },
  insightAction: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "6px 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(31, 77, 58, 0.1)",
    color: "var(--accent-primary)",
    fontSize: "12px",
    fontWeight: 600,
    textDecoration: "none",
    width: "fit-content",
  },
  priorityCard: {
    marginTop: "16px",
  },
  priorityLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    fontWeight: 600,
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
  },
  priorityBullet: {
    color: "var(--accent-primary)",
    fontWeight: 700,
    fontSize: "14px",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "16px",
    borderTop: "1px solid var(--border)",
  },
};

export default AdminUserAnalysis;