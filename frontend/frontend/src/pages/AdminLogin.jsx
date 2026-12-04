import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import api from "../services/api";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/admin/auth/login", {
        email,
        password,
      });

      const data = response.data;

      if (data.success && data.token && data.user?.role === "admin") {
        // Use auth context to store token
        login({ token: data.token, user: data.user });
        navigate("/admin");
      } else {
        setError(data.message || "Login failed. Admin access required.");
      }
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <motion.section
        style={styles.brandPanel}
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 0.5 }}
      >
        <div style={styles.brandOverlay} />
        <div style={styles.brandContent}>
          <p style={styles.eyebrow}>SAMBHAV ADMIN</p>
          <h1 style={styles.brandTitle}>Admin Panel</h1>
          <p style={styles.brandText}>
            Sign in with your registered admin ID and password to access the admin dashboard.
          </p>
          <p style={styles.brandFootnote}>Restricted access for authorized administrators only.</p>
        </div>
      </motion.section>

      <section style={styles.formPanel}>
        <Card variant="elevated" padding="lg" style={styles.formCard}>
          <h2 style={styles.formTitle}>Admin Login</h2>
          <p style={styles.formSubtitle}>
            Sign in with your registered admin ID and password.
          </p>
          {error && <p style={styles.error}>{error}</p>}

          <form style={styles.form} onSubmit={handleLogin}>
            <label style={styles.label} htmlFor="admin-email">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              autoComplete="email"
              disabled={loading}
              placeholder="admin@sambhav.ai"
            />

            <label style={styles.label} htmlFor="admin-password">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              autoComplete="current-password"
              disabled={loading}
              placeholder="Enter admin password"
            />

            <Button
              type="submit"
              fullWidth
              loading={loading}
              disabled={!email || !password}
              style={styles.submitButton}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p style={styles.altText}>
            Don't have an admin account?{" "}
            <Link to="/admin/signup" style={styles.altLink}>
              Create Admin Account
            </Link>
          </p>
        </Card>
      </section>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "calc(100vh - 96px)",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    borderRadius: "14px",
    overflow: "hidden",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    boxShadow: "var(--shadow-soft)",
  },
  brandPanel: {
    position: "relative",
    minHeight: "440px",
    padding: "48px clamp(24px, 5vw, 56px)",
    display: "flex",
    alignItems: "center",
    background:
      "radial-gradient(120% 130% at 0% 0%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 48%, rgba(0,0,0,0) 100%), linear-gradient(145deg, #1f4d3a 0%, #173a2d 55%, #10271f 100%)",
  },
  brandOverlay: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "linear-gradient(130deg, rgba(255,255,255,0.07), rgba(255,255,255,0) 40%), radial-gradient(circle at 80% 20%, rgba(196,138,58,0.22), rgba(196,138,58,0) 40%)",
    pointerEvents: "none",
  },
  brandContent: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    maxWidth: "460px",
  },
  brandTitle: {
    color: "#ffffff",
    fontSize: "clamp(2rem, 3.2vw, 3rem)",
    lineHeight: 1.14,
  },
  brandText: {
    color: "rgba(255,255,255,0.86)",
    fontSize: "16px",
    lineHeight: 1.6,
  },
  brandFootnote: {
    color: "rgba(255,255,255,0.72)",
    fontSize: "14px",
    marginTop: "6px",
  },
  eyebrow: {
    color: "rgba(255,255,255,0.78)",
    letterSpacing: "0.12em",
    fontSize: "12px",
    fontWeight: 600,
  },
  heroTitle: {
    color: "#ffffff",
    fontSize: "clamp(2rem, 3.2vw, 3rem)",
    lineHeight: 1.14,
  },
  heroText: {
    color: "rgba(255,255,255,0.86)",
    fontSize: "16px",
    lineHeight: 1.6,
  },
  formPanel: {
    display: "grid",
    placeItems: "center",
    padding: "clamp(22px, 4vw, 40px)",
    backgroundColor: "var(--bg)",
  },
  formCard: {
    width: "100%",
    maxWidth: "480px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  formTitle: {
    fontSize: "30px",
    textAlign: "center",
    color: "var(--text-primary)",
    marginBottom: "8px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "4px",
  },
  label: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    fontWeight: 500,
  },
  input: {
    minHeight: "48px",
    padding: "0 14px",
    borderRadius: "10px",
    border: "1px solid var(--border)",
    outline: "none",
    fontSize: "14px",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
    marginTop: "2px",
    textAlign: "center",
  },
  submitButton: {
    marginTop: "10px",
    minHeight: "48px",
    backgroundColor: "rgba(210, 170, 120, 0.3)",
    color: "#8b5a2b",
    border: "1px solid rgba(210, 170, 120, 0.5)",
  },
  altText: {
    marginTop: "2px",
    fontSize: "14px",
    color: "var(--text-secondary)",
  },
  altLink: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "14px",
  },
};

export default AdminLogin;