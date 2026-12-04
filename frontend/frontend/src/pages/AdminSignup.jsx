import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import api from "../services/api";

const AdminSignup = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminSecret, setAdminSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password.trim() || !adminSecret.trim()) {
      setError("Name, email, password, and admin secret are all required.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/admin/auth/signup", {
        name: name.trim(),
        email: email.trim(),
        password,
        adminSecret: adminSecret.trim(),
      });

      if (response?.data?.success === false) {
        throw new Error(response?.data?.message || "Signup failed");
      }

      navigate("/admin/login", {
        replace: true,
        state: { signupSuccess: true },
      });
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Could not create admin account. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <motion.section style={styles.brandPanel}>
        <div style={styles.brandOverlay} />
        <div style={styles.brandContent}>
          <p style={styles.eyebrow}>SAMBHAV ADMIN</p>
          <h1 style={styles.brandTitle}>Create Admin Account</h1>
          <p style={styles.brandText}>
            Register a new admin account for the Sambhav platform.
          </p>
          <p style={styles.brandFootnote}>Admin secret required for security.</p>
        </div>
      </motion.section>

      <section style={styles.formPanel}>
        <Card variant="elevated" padding="lg" style={styles.formCard}>
          <h2 style={styles.formTitle}>Create Admin Account</h2>
          <p style={styles.formSubtitle}>
            Enter your details and the admin secret to create an admin account.
          </p>

          <form style={styles.form} onSubmit={handleSubmit}>
            <label style={styles.label} htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={styles.input}
              autoComplete="name"
              disabled={loading}
              placeholder="Your full name"
            />

            <label style={styles.label} htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              autoComplete="email"
              disabled={loading}
              placeholder="admin@sambhav.ai"
            />

            <label style={styles.label} htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
              disabled={loading}
              placeholder="Create a strong password"
            />

            <label style={styles.label} htmlFor="admin-secret">
              Admin Secret *
            </label>
            <input
              id="admin-secret"
              type="password"
              value={adminSecret}
              onChange={(e) => setAdminSecret(e.target.value)}
              style={styles.input}
              autoComplete="off"
              disabled={loading}
              placeholder="Enter admin secret"
            />

            {error ? <p style={styles.error}>{error}</p> : null}

            <Button
              type="submit"
              fullWidth
              loading={loading}
              disabled={!name || !email || !password || !adminSecret}
              style={styles.submitButton}
            >
              Create Admin Account
            </Button>
          </form>

          <p style={styles.altText}>
            Already have an account?{" "}
            <Link to="/admin/login" style={styles.altLink}>
              Sign in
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
  eyebrow: {
    color: "rgba(255,255,255,0.78)",
    letterSpacing: "0.12em",
    fontSize: "12px",
    fontWeight: 600,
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
  },
  formSubtitle: {
    marginBottom: "4px",
    fontSize: "14px",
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
  },
};

export default AdminSignup;
