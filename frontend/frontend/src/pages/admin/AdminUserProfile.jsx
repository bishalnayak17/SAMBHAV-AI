import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/common/Card";
import SectionHeader from "../../components/common/SectionHeader";
import api from "../../services/api";
import AIChatAssistant from "../../components/ai/AIChatAssistant";

const DBS_CRITERIA = [
  { key: "initial_assessment", label: "Initial DBS Assessment", points: 20, description: "Baseline behavioral digital safety score from the 10-question assessment" },
  { key: "suspicious_links", label: "Suspicious Link Interactions", points: 20, description: "Clicks on phishing/malicious links detected through consented monitoring" },
  { key: "website_safety", label: "Website Safety Indicators", points: 15, description: "HTTPS usage, certificate validity, known safe/unsafe domains visited" },
  { key: "device_security", label: "Device/Browser Security", points: 15, description: "OS updates, browser version, security features enabled (firewall, antivirus)" },
  { key: "download_safety", label: "Download Safety", points: 10, description: "File source verification, executable downloads from trusted sources" },
  { key: "account_security", label: "Account Security Practices", points: 10, description: "2FA enabled, password strength, unique passwords, breach monitoring" },
  { key: "consistency", label: "Digital Safety Consistency", points: 10, description: "Consistent safe behavior patterns over time vs. sporadic risky actions" },
];

const AdminUserProfile = () => {
  const { userId } = useParams();
  const { token } = useAuth();
  const [user, setUser] = useState(null);
  const [latestDBS, setLatestDBS] = useState(null);
  const [dbsHistory, setDbsHistory] = useState([]);
  const [monitoring, setMonitoring] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadUserData();
  }, [userId, token]);

  const loadUserData = async () => {
    try {
      if (!token) {
        setError("Admin not logged in");
        setLoading(false);
        return;
      }

      const userRes = await api.get(`/admin/users/${userId}`);
      if (userRes.data.success) {
        const u = userRes.data.user;
        setUser({ ...u, policies: userRes.data.policies, claims: userRes.data.claims });
      } else {
        throw new Error(userRes.data.message || "User not found");
      }

      const dbsRes = await api.get(`/admin/users/${userId}/dbs`);
      if (dbsRes.data.success && dbsRes.data.latestDBS) {
        setLatestDBS(dbsRes.data.latestDBS);
      }

      const historyRes = await api.get(`/admin/users/${userId}/history`);
      if (historyRes.data.success) {
        setDbsHistory(historyRes.data.dbsHistory);
      }

      // Fetch consent-gated monitored criteria (in-app navigation analysis).
      try {
        const monRes = await api.get(`/monitoring/summary/${userId}`);
        if (monRes.data.success) {
          setMonitoring(monRes.data);
        }
      } catch {
        /* monitoring is additive — don't fail the page if unavailable */
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load user data",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.section
        style={styles.page}
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader title="User Profile" subtitle="Loading..." userId={userId} />
        <p style={{ textAlign: "center", marginTop: "20px" }}>Loading user data...</p>
    </motion.section>
    );
  }

  if (error) {
    return (
      <motion.section
        style={styles.page}
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader title="User Profile" subtitle="Error" userId={userId} />
        <Card variant="subtle" style={styles.errorCard}>
          <p style={styles.errorText}>{error}</p>
        </Card>
      </motion.section>
    );
  }

  if (!user) {
    return (
      <motion.section
        style={styles.page}
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader title="User Profile" subtitle="Not Found" userId={userId} />
        <p style={{ textAlign: "center", marginTop: "20px" }}>
          User not found.
        </p>
        {/* AI Chat Assistant */}
      <AIChatAssistant userContext={{ role: "admin" }} />
    </motion.section>
    );
  }

  const getScoreColor = (score) => {
    if (score < 40) return "#e74c3c";
    if (score < 55) return "#e67e22";
    if (score < 70) return "#f39c12";
    if (score < 85) return "#f1c40f";
    if (score < 95) return "#2ecc71";
    return "#27ae60";
  };

  const getStatusLabel = (status) => {
    const labels = {
      very_poor: "Very Poor",
      poor: "Poor",
      fair: "Fair",
      good: "Good",
      very_good: "Very Good",
      excellent: "Excellent",
      not_assessed: "Not Assessed",
    };
    return labels[status] || status;
  };

  // Lookup a monitored criterion's analysed score by key.
  const monCriterion = (key) =>
    monitoring?.criteria?.find((c) => c.key === key) || null;

  return (
    <motion.section
      style={styles.page}
      animate={{ opacity: [0, 1] }}
      transition={{ duration: 0.5 }}
    >
      <div style={styles.headerRow}>
        <SectionHeader title="User Profile" subtitle={user.email} userId={userId} />
        <Link to="/admin/users" style={styles.backButton}>
          ← Back to Users
        </Link>
      </div>

      {/* User Info Cards */}
      <div style={styles.infoGrid}>
        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.infoTitle}>Basic Information</h3>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Name:</span>
            <span style={styles.infoValue}>{user.name}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Email:</span>
            <span style={styles.infoValue}>{user.email}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Role:</span>
            <span style={{ ...styles.infoValue, color: user.role === 'admin' ? '#e74c3c' : '#3498db', fontWeight: 600 }}>
              {user.role}
            </span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Registered:</span>
            <span style={styles.infoValue}>{new Date(user.createdAt).toLocaleDateString()}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Monitoring Consent:</span>
            <span style={{ ...styles.infoValue, color: user.agreeMonitoring ? '#2ecc71' : '#e74c3c' }}>
              {user.agreeMonitoring ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </Card>

        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.infoTitle}>Risk Profile</h3>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Current Risk Score:</span>
            <span style={{ ...styles.infoValue, fontSize: "1.5rem", fontWeight: 700, color: getScoreColor(user.riskScore) }}>
              {user.riskScore || 0}/100
            </span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Risk Level:</span>
            <span style={{ ...styles.infoValue, color: getScoreColor(user.riskLevel), fontWeight: 600 }}>
              {getStatusLabel(user.riskLevel)}
            </span>
          </div>
        </Card>
      </div>

      {/* DBS Score Breakdown */}
      <Card variant="elevated" padding="lg" style={styles.dbsCard}>
        <SectionHeader title="DBS Score Breakdown" subtitle="Detailed scoring criteria (Total: 100 points)" />

        {latestDBS ? (
          <>
            <div style={styles.scoreHeader}>
              <div style={styles.currentScore}>
                <div style={{ ...styles.scoreNumber, color: getScoreColor(latestDBS.score) }}>
                  {latestDBS.score}
                </div>
                <div style={styles.scoreLabel}>
                  {getStatusLabel(latestDBS.status)}
                </div>
                <div style={styles.scoreDate}>
                  Updated: {new Date(latestDBS.createdAt).toLocaleDateString()}
                </div>
              </div>
              {latestDBS.aiAnalysis && (
                <div style={styles.aiAnalysis}>
                  <h4 style={styles.aiTitle}>AI Analysis</h4>
                  <p style={styles.aiText}>{latestDBS.aiAnalysis.summary}</p>
                  {latestDBS.aiAnalysis.strengths && (
                    <div style={styles.aiList}>
                      <strong>Strengths:</strong>
                      <ul>
                        {latestDBS.aiAnalysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                  {latestDBS.aiAnalysis.weaknesses && (
                    <div style={styles.aiList}>
                      <strong>Weaknesses:</strong>
                      <ul>
                        {latestDBS.aiAnalysis.weaknesses.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={styles.criteriaGrid}>
              {DBS_CRITERIA.map((criterion) => {
                const mon = monCriterion(criterion.key);
                return (
                  <Card key={criterion.key} variant="subtle" padding="md" style={styles.criterionCard}>
                    <div style={styles.criterionHeader}>
                      <span style={styles.criterionLabel}>{criterion.label}</span>
                      <span style={styles.criterionPoints}>{criterion.points} pts</span>
                    </div>
                    <p style={styles.criterionDesc}>{criterion.description}</p>
                    <div style={styles.criterionStatus}>
                      {mon ? (
                        <>
                          <span style={{ ...styles.monitoredScore, color: getScoreColor(mon.score) }}>
                            {mon.score}/100
                          </span>
                          <span style={{ ...styles.statusValue, color: getScoreColor(mon.score), fontWeight: 600 }}>
                            {getStatusLabel(mon.status)}
                          </span>
                        </>
                      ) : (
                        <span style={{ ...styles.statusValue, color: '#6c757d' }}>Awaiting monitored data</span>
                      )}
                    </div>
                    {mon ? (
                      <p style={styles.monitoredNote}>
                        {mon.analysis}
                      </p>
                    ) : null}
                  </Card>
                );
              })}
            </div>

            <div style={styles.transparencyNote}>
              <strong>Analysed by Sambhav.</strong> These criterion scores are computed by Sambhav from
              consent-gated in-app navigation and protective-feature activity.
              "Awaiting monitored data" means the user has not yet generated enough consented activity
              to evaluate that criterion; it does not imply a negative assessment.
            </div>
            {monitoring ? (
              <div style={styles.monitoredSummary}>
                <div style={styles.monitoredSummaryLabel}>
                  {monitoring.consent_enabled
                    ? "Monitoring consent: Enabled"
                    : "Monitoring consent: Disabled"}
                </div>
                <div style={styles.monitoredSummaryMeta}>
                  Composite (monitored criteria): {monitoring.composite_score}/100 •
                  Last activity: {monitoring.last_updated ? new Date(monitoring.last_updated).toLocaleDateString() : "none recorded"}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <div style={styles.noDBS}>
            <p style={styles.noDBSText}>
              This user has not completed the DBS assessment yet.
            </p>
            <p style={styles.noDBSNote}>
              The DBS score is calculated from a 10-question behavioral assessment.
              Score breakdown criteria are shown below for reference.
            </p>
            <div style={styles.criteriaGrid}>
              {DBS_CRITERIA.map((criterion) => (
                <Card key={criterion.key} variant="subtle" padding="md" style={styles.criterionCard}>
                  <div style={styles.criterionHeader}>
                    <span style={styles.criterionLabel}>{criterion.label}</span>
                    <span style={styles.criterionPoints}>{criterion.points} pts</span>
                  </div>
                  <p style={styles.criterionDesc}>{criterion.description}</p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* DBS History */}
      <Card variant="elevated" padding="lg" style={styles.historyCard}>
        <SectionHeader title="DBS Score History" subtitle="All assessments for this user" />
        {dbsHistory.length > 0 ? (
          <div style={styles.historyList}>
            {dbsHistory.map((item) => (
              <div key={item.id} style={styles.historyItem}>
                <div style={styles.historyDate}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </div>
                <div style={styles.historyScore} style={{ color: getScoreColor(item.score) }}>
                  {item.score}/100
                </div>
                <div style={styles.historyStatus} style={{ color: getScoreColor(item.status) }}>
                  {getStatusLabel(item.status)}
                </div>
                <div style={styles.historySource}>
                  {item.source}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={styles.plain}>No DBS history found.</p>
        )}
      </Card>

      {/* User Activity Summary */}
      <div style={styles.infoGrid}>
        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.infoTitle}>Activity Summary</h3>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Active Policies:</span>
            <span style={styles.infoValue}>{user.policies || 0}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Claims Filed:</span>
            <span style={styles.infoValue}>{user.claims || 0}</span>
          </div>
        </Card>
      </div>
      {/* AI Chat Assistant */}
      <AIChatAssistant userContext={{ role: "admin" }} />
    </motion.section>
  );
};

const styles = {
  page: {
    padding: "clamp(24px, 4vw, 40px)",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  },
  backButton: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "14px",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  infoCard: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  infoTitle: {
    margin: "0 0 12px",
    fontSize: "14px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--accent-primary)",
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid var(--border)",
  },
  infoLabel: {
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  infoValue: {
    fontSize: "13px",
    fontWeight: 500,
    color: "var(--text-primary)",
  },
  dbsCard: {
    marginBottom: "24px",
  },
  scoreHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
    paddingBottom: "20px",
    borderBottom: "1px solid var(--border)",
    flexWrap: "wrap",
    gap: "20px",
  },
  currentScore: {
    textAlign: "center",
  },
  scoreNumber: {
    fontSize: "4rem",
    fontWeight: 700,
    lineHeight: 1,
  },
  scoreLabel: {
    fontSize: "1.2rem",
    fontWeight: 600,
    marginTop: "8px",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  scoreDate: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    marginTop: "4px",
  },
  aiAnalysis: {
    maxWidth: "400px",
    flex: 1,
  },
  aiTitle: {
    margin: "0 0 8px",
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--accent-primary)",
  },
  aiText: {
    margin: "0 0 12px",
    fontSize: "13px",
    lineHeight: 1.6,
    color: "var(--text-primary)",
  },
  aiList: {
    margin: "0",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  criteriaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
    marginTop: "16px",
  },
  criterionCard: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  criterionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  criterionLabel: {
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  criterionPoints: {
    fontSize: "12px",
    fontWeight: 700,
    color: "var(--accent-primary)",
    backgroundColor: "rgba(210, 170, 120, 0.15)",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  criterionDesc: {
    margin: "0",
    fontSize: "12px",
    lineHeight: 1.5,
    color: "var(--text-secondary)",
  },
  criterionStatus: {
    marginTop: "8px",
    paddingTop: "8px",
    borderTop: "1px solid var(--border)",
    display: "flex",
    gap: "12px",
    alignItems: "center",
    fontSize: "12px",
  },
  monitoredScore: {
    fontSize: "18px",
    fontWeight: 700,
    fontFamily: '"Playfair Display", serif',
  },
  monitoredNote: {
    marginTop: "8px",
    paddingTop: "8px",
    borderTop: "1px dashed var(--border)",
    fontSize: "11px",
    lineHeight: 1.5,
    color: "var(--text-secondary)",
    fontStyle: "italic",
  },
  monitoredSummary: {
    marginTop: "16px",
    padding: "12px 14px",
    backgroundColor: "rgba(31, 77, 58, 0.06)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  monitoredSummaryLabel: {
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "var(--accent-primary)",
  },
  monitoredSummaryMeta: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  statusLabel: {
    fontWeight: 600,
    color: "var(--text-secondary)",
  },
  statusValue: {
    color: "var(--text-secondary)",
  },
  transparencyNote: {
    marginTop: "20px",
    padding: "16px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    fontSize: "12px",
    lineHeight: 1.6,
    color: "var(--text-secondary)",
  },
  noDBS: {
    textAlign: "center",
    padding: "40px 20px",
  },
  noDBSText: {
    margin: "0 0 16px",
    fontSize: "16px",
    color: "var(--text-primary)",
  },
  noDBSNote: {
    margin: "0 0 24px",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  historyCard: {
    marginBottom: "24px",
  },
  historyList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  historyItem: {
    display: "grid",
    gridTemplateColumns: "150px 100px 120px 1fr",
    gap: "16px",
    padding: "12px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  historyDate: {
    fontSize: "13px",
    fontWeight: 500,
    color: "var(--text-secondary)",
  },
  historyScore: {
    fontSize: "14px",
    fontWeight: 700,
  },
  historyStatus: {
    fontSize: "13px",
    fontWeight: 600,
    textTransform: "capitalize",
    letterSpacing: "0.02em",
  },
  historySource: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  plain: {
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  errorCard: {
    padding: "20px",
    textAlign: "center",
    color: "#a12727",
  },
  errorText: {
    margin: "10px 0",
  },
};

export default AdminUserProfile;