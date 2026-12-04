import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/common/Card";
import PageContainer from "../../components/layout/PageContainer";
import SectionHeader from "../../components/common/SectionHeader";
import AIChatAssistant from "../../components/ai/AIChatAssistant";
import api from "../../services/api";

const RISK_COLORS = {
  low: "#2ecc71",
  medium: "#f1c40f",
  high: "#e74c3c",
  very_poor: "#e74c3c",
  poor: "#e67e22",
  fair: "#f39c12",
  good: "#f1c40f",
  very_good: "#2ecc71",
  excellent: "#27ae60",
};

const getRiskColor = (level) => RISK_COLORS[level] || "#95a5a6";

const getDbsColor = (score) => {
  const s = Number(score);
  if (!Number.isFinite(s)) return "#95a5a6";
  if (s < 40) return "#e74c3c";
  if (s < 55) return "#e67e22";
  if (s < 70) return "#f39c12";
  if (s < 85) return "#f1c40f";
  if (s < 95) return "#2ecc71";
  return "#27ae60";
};

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString();
};

const AdminPolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/admin/policies");
        const data = res?.data;
        if (data?.success) {
          setPolicies(data.policies || []);
        } else {
          throw new Error(data?.message || "Failed to load policies.");
        }
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load policies.",
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <PageContainer>
      <SectionHeader
        title="All Policies"
        subtitle="Every policy purchased across the platform, with the holder's DBS score and risk level."
      />

      {loading ? <p style={styles.message}>Loading policies...</p> : null}
      {error ? <p style={styles.error}>{error}</p> : null}

      {!loading && !error ? (
        policies.length ? (
          <Card variant="elevated" padding="lg" style={styles.tableCard}>
            <div style={styles.tableWrap}>
              <div style={styles.tableHeader}>
                <div style={styles.col}>Policy</div>
                <div style={styles.col}>Holder</div>
                <div style={styles.col}>Purchased</div>
                <div style={styles.col}>Ends</div>
                <div style={styles.col}>DBS Score</div>
                <div style={styles.col}>Risk Level</div>
                <div style={styles.col}>Status</div>
              </div>
              {policies.map((p) => (
                <div key={p.id} style={styles.tableRow}>
                  <div style={styles.col}>
                    <span style={styles.planName}>{p.planName}</span>
                    <span style={styles.policyId}>#{p.id}</span>
                  </div>
                  <div style={styles.col}>
                    <Link to={`/admin/user-analysis/${p.userId}`} style={styles.userLink}>
                      {p.userName}
                    </Link>
                    <span style={styles.userEmail}>{p.userEmail}</span>
                  </div>
                  <div style={styles.col}>{formatDate(p.startDate || p.createdAt)}</div>
                  <div style={styles.col}>{formatDate(p.endDate)}</div>
                  <div style={styles.col}>
                    {p.dbsScore !== null && p.dbsScore !== undefined ? (
                      <span style={{ ...styles.dbsScore, color: getDbsColor(p.dbsScore) }}>
                        {p.dbsScore}/100
                      </span>
                    ) : (
                      <span style={styles.dbsNa}>Not assessed</span>
                    )}
                  </div>
                  <div style={styles.col}>
                    <span
                      style={{
                        ...styles.riskBadge,
                        color: getRiskColor(p.riskLevel),
                        borderColor: getRiskColor(p.riskLevel),
                      }}
                    >
                      {(p.riskLevel || "low").toUpperCase()}
                    </span>
                  </div>
                  <div style={styles.col}>
                    <span
                      style={{
                        ...styles.statusBadge,
                        ...(p.status === "active" ? styles.statusActive : null),
                      }}
                    >
                      {(p.status || "active").replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p style={styles.footer}>
              {policies.length} polic{policies.length === 1 ? "y" : "ies"} on record.
            </p>
          </Card>
        ) : (
          <Card variant="subtle" padding="lg">
            <p style={styles.message}>No policies have been purchased yet.</p>
          </Card>
        )
      ) : null}
      {/* AI Chat Assistant */}
      <AIChatAssistant userContext={{ role: "admin" }} />
    </PageContainer>
  );
};

const styles = {
  message: {
    color: "var(--text-secondary)",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
  },
  tableCard: {
    overflowX: "auto",
  },
  tableWrap: {
    width: "100%",
    minWidth: "760px",
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1.3fr 1.6fr 1fr 1fr 0.9fr 0.9fr 0.9fr",
    gap: "8px",
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--text-secondary)",
    padding: "8px 12px",
    borderBottom: "1px solid var(--border)",
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1.3fr 1.6fr 1fr 1fr 0.9fr 0.9fr 0.9fr",
    gap: "8px",
    padding: "14px 12px",
    borderBottom: "1px solid var(--border)",
    alignItems: "center",
  },
  col: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    fontSize: "13px",
  },
  planName: {
    fontWeight: 700,
    color: "var(--text-primary)",
  },
  policyId: {
    fontSize: "11px",
    color: "var(--text-secondary)",
  },
  userLink: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "13px",
  },
  userEmail: {
    fontSize: "11px",
    color: "var(--text-secondary)",
  },
  dbsScore: {
    fontSize: "15px",
    fontWeight: 700,
  },
  dbsNa: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  riskBadge: {
    alignSelf: "flex-start",
    padding: "3px 8px",
    borderRadius: "999px",
    border: "1px solid",
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "0.04em",
  },
  statusBadge: {
    alignSelf: "flex-start",
    padding: "3px 8px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: 700,
    textTransform: "capitalize",
    backgroundColor: "var(--surface-alt)",
    color: "var(--text-secondary)",
  },
  statusActive: {
    backgroundColor: "rgba(31, 77, 58, 0.16)",
    color: "#14563f",
  },
  footer: {
    marginTop: "14px",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
};

export default AdminPolicies;
