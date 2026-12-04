import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/common/Card";
import SectionHeader from "../../components/common/SectionHeader";
import api from "../../services/api";
import SambhavUserAnalysis from "../../components/admin/SambhavUserAnalysis";
import AIChatAssistant from "../../components/ai/AIChatAssistant";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analysisUser, setAnalysisUser] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      const data = res?.data;
      if (data?.success) {
        setUsers(data.users || []);
      } else {
        throw new Error(data?.message || "Failed to load users.");
      }
    } catch (err) {
      setError("Failed to load users");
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
        <SectionHeader title="User Management" subtitle="Loading..." />
        <p style={{ textAlign: "center", marginTop: "20px" }}>Loading users...</p>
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
        <SectionHeader title="User Management" subtitle="Error" />
        <Card variant="subtle" style={styles.errorCard}>
          <p style={styles.errorText}>{error}</p>
        </Card>
    </motion.section>
    );
  }

  const getRoleColor = (role) => {
    const colors = {
      admin: "#e74c3c",
      user: "#3498db",
    };
    return colors[role] || "#95a5a6";
  };

  const getRiskColor = (level) => {
    const colors = {
      low: "#2ecc71",
      medium: "#f1c40f",
      high: "#e74c3c",
      "very_poor": "#e74c3c",
      poor: "#e67e22",
      fair: "#f39c12",
      good: "#f1c40f",
      "very_good": "#2ecc71",
      excellent: "#27ae60",
    };
    return colors[level] || "#95a5a6";
  };

  return (
    <motion.section
      style={styles.page}
      animate={{ opacity: [0, 1] }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeader title="User Management" subtitle="Registered Users Overview" />

      {analysisUser ? (
        <SambhavUserAnalysis
          userId={analysisUser.id}
          user={analysisUser}
          onClose={() => setAnalysisUser(null)}
        />
      ) : null}

      <Card variant="elevated" padding="lg" style={styles.usersTableCard}>
        <SectionHeader title="Users" />
        {users.length > 0 ? (
          <div style={styles.usersTable}>
            <div style={styles.tableHeader}>
              <div style={styles.tableHeaderCol}>Name</div>
              <div style={styles.tableHeaderCol}>Email</div>
              <div style={styles.tableHeaderCol}>Role</div>
              <div style={styles.tableHeaderCol}>Risk Level</div>
              <div style={styles.tableHeaderCol}>DBS Score</div>
              <div style={styles.tableHeaderCol}>Actions</div>
            </div>
            {users.map((user) => (
              <div key={user.id} style={styles.tableRow}>
                <div style={styles.tableCell}>{user.name || "—"}</div>
                <div style={styles.tableCell}>{user.email || "—"}</div>
                <div style={styles.tableCell}
                     style={{ color: getRoleColor(user.role), fontWeight: 600 }}>
                  {user.role}
                </div>
                <div style={styles.tableCell}
                     style={{ color: user.role === 'admin' ? '#95a5a6' : getRiskColor(user.riskLevel || user.dbsStatus), fontWeight: 600 }}>
                  {user.role === 'admin' ? '—' : (user.riskLevel || user.dbsStatus)}
                </div>
                <div style={styles.tableCell}>{user.dbsScore !== null ? `${user.dbsScore}/100` : "Not assessed"}</div>
                <div style={styles.actionsCell}>
                  <Link
                    to={`/admin/user-analysis/${user.id}`}
                    style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 500 }}
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => setAnalysisUser(user)}
                    style={styles.analyseButton}
                  >
                    Analysis by Sambhav
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={styles.plain}>No users found.</p>
        )}
      </Card>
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
  errorCard: {
    padding: "20px",
    textAlign: "center",
    color: "#a12727",
  },
  plain: {
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  usersTableCard: {
    marginTop: "32px",
    padding: "24px",
  },
  usersTable: {
    width: "100%",
    overflowX: "auto",
    marginTop: "16px",
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr 1.2fr",
    gap: "14px",
    marginBottom: "12px",
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--text-secondary)",
  },
  tableHeaderCol: {
    padding: "10px 12px",
    borderRadius: "8px",
    backgroundColor: "var(--surface-alt)",
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr 1.2fr",
    gap: "14px",
    padding: "16px 12px",
    borderBottom: "1px solid var(--border)",
    alignItems: "center",
    transition: "all 150ms ease",
    "&:hover": {
      backgroundColor: "var(--surface-alt)",
    },
  },
  tableCell: {
    fontSize: "13px",
    color: "var(--text-primary)",
  },
  actionsCell: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    alignItems: "flex-start",
  },
  analyseButton: {
    border: "none",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    fontSize: "11px",
    fontWeight: 600,
    padding: "7px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    letterSpacing: "0.02em",
  },
};

export default AdminUsers;
