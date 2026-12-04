import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Card from "../components/common/Card";
import SectionHeader from "../components/common/SectionHeader";
import api from "../services/api";

const AdminDashboard = () => {
  const { token } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let pending = 2;

    const release = () => {
      pending -= 1;
      if (pending <= 0) {
        setLoading(false);
      }
    };

    loadMetrics().finally(release);
    loadUsers().finally(release);
  }, [token]);

  const loadMetrics = async () => {
    try {
      const response = await api.get("/admin/metrics");
      const data = response.data;
      if (data.success) {
        setMetrics(data.stats || data);
      }
    } catch (err) {
      setError("Failed to load dashboard statistics");
    }
  };

  const loadUsers = async () => {
    try {
      const response = await api.get("/admin/users");
      const data = response.data;
      if (data.success) {
        setUsers(data.users || []);
      }
    } catch (err) {
      setError("Failed to load users");
    }
  };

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
      very_poor: "#e74c3c",
      poor: "#e67e22",
      fair: "#f39c12",
      good: "#f1c40f",
      very_good: "#2ecc71",
      excellent: "#27ae60",
    };
    return colors[level] || "#6c757d";
  };

  if (loading) {
    return (
      <motion.section
        style={styles.page}
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader title="Admin Dashboard" subtitle="Loading..." />
        <p style={{ textAlign: "center", marginTop: "20px" }}>
          Loading admin panel data...
        </p>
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
        <SectionHeader title="Admin Dashboard" subtitle="Error" />
        <Card variant="subtle" style={styles.errorCard}>
          <p style={styles.errorText}>{error}</p>
        </Card>
      </motion.section>
    );
  }

  const m = metrics || {};

  return (
    <motion.section
      style={styles.page}
      animate={{ opacity: [0, 1] }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeader title="Admin Dashboard" subtitle="Platform Overview" />

      {/* Stats Summary Row */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.totalUsers ?? 0}</div>
          <div style={styles.statLabel}>Total Users</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.totalPolicies ?? 0}</div>
          <div style={styles.statLabel}>Active Policies</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.totalClaimsPending ?? 0}</div>
          <div style={styles.statLabel}>Claims Pending</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.totalClaims ?? 0}</div>
          <div style={styles.statLabel}>Total Claims</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.approvedClaims ?? 0}</div>
          <div style={styles.statLabel}>Approved Claims</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.rejectedClaims ?? 0}</div>
          <div style={styles.statLabel}>Rejected Claims</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.totalDBSAssessments ?? 0}</div>
          <div style={styles.statLabel}>DBS Assessments</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{m.averageDBSScore ?? 0}</div>
          <div style={styles.statLabel}>Avg DBS Score</div>
        </div>
      </div>

      {/* Users Table */}
      <Card variant="elevated" padding="lg" style={styles.usersCard}>
        <SectionHeader title="Registered Users" />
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
                     style={{ color: getRiskColor(user.role === 'admin' ? 'n/a' : (user.riskLevel || user.dbsStatus)), fontWeight: 600 }}>
                  {user.role === 'admin' ? '—' : (user.riskLevel || user.dbsStatus)}
                </div>
                <div style={styles.tableCell}>
                  {user.dbsScore !== null ? `${user.dbsScore}/100` : "Not assessed"}
                </div>
                <div style={styles.tableCell}>
                  <Link
                    to={`/admin/user-analysis/${user.id}`}
                    style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 500 }}
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={styles.plain}>No users found.</p>
        )}
      </Card>
    </motion.section>
  );
};

const styles = {
  page: {
    padding: "clamp(24px, 4vw, 40px)",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "20px",
    marginBottom: "40px",
  },
  statCard: {
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "14px",
    padding: "24px 18px",
    textAlign: "center",
    transition: "all 200ms ease",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    justifyContent: "center",
    "&:hover": {
      borderColor: "var(--accent-primary)",
      transform: "translateY(-2px)",
      boxShadow: "0 8px 24px rgba(10, 24, 19, 0.06)",
    },
  },
  statNumber: {
    fontSize: "2.25rem",
    fontWeight: 700,
    color: "var(--accent-primary)",
    margin: 0,
    lineHeight: 1,
    fontFamily: '"Playfair Display", serif',
  },
  statLabel: {
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "var(--text-secondary)",
    fontWeight: 600,
  },
  usersCard: {
    marginTop: "40px",
    padding: "24px",
  },
  usersTable: {
    width: "100%",
    overflowX: "auto",
    marginTop: "20px",
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr 1fr",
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
    gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr 1fr",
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
  errorCard: {
    padding: "20px",
    textAlign: "center",
    color: "#a12727",
  },
  errorText: {
    margin: "10px 0",
  },
  plain: {
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
};

export default AdminDashboard;
