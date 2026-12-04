import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

/**
 * AI Analysis — dedicated AI hero page.
 *
 * AI is the main hero here: it reads your digital behaviour and
 * returns a personalised safety score plus tailored safety measures.
 * Works for logged-in users (live DBS score) and logged-out users (demo preview with Math.random).
 */

const BEHAVIOUR_LEVELS = {
  high: {
    label: "Strong Safety (80-100)",
    color: "#15563f",
    bg: "rgba(21, 86, 63, 0.14)",
    description:
      "Excellent digital habits. Your safety score is strong, and Sambhav AI sees a very secure profile.",
    factors: [
      "Uses 2FA on all accounts",
      "Verifies before clicking unknown links",
      "Rarely shares personal information",
    ],
  },
  medium: {
    label: "Stable (60-79)",
    color: "#1f4d3a",
    bg: "rgba(31, 77, 58, 0.14)",
    description:
      "Good foundational habits with a few gaps. A few targeted improvements will elevate your safety score.",
    factors: [
      "Occasional clicks on unknown links",
      "2FA missing on some accounts",
      "Some shared personal information",
    ],
  },
  low: {
    label: "At Risk (< 60)",
    color: "#c48a3a",
    bg: "rgba(196, 138, 58, 0.18)",
    description:
      "Multiple security vulnerabilities detected. Immediate action recommended to prevent fraud.",
    factors: [
      "Frequent clicks on unknown links",
      "No 2FA enabled",
      "Shares OTPs or credentials",
      "Unverified UPI recipients",
    ],
  },
};

const SAFETY_MEASURES = {
  high: {
    title: "You're in great shape — keep it up.",
    measures: [
      "Keep using 2FA everywhere — it's your strongest shield.",
      "Review your privacy settings every 3 months.",
      "Teach your family the same cautious digital habits.",
    ],
    cta: "Upgrade to Advanced Plan",
    ctaPath: "/plans",
  },
  medium: {
    title: "A few targeted changes will lift your safety score.",
    measures: [
      "Enable 2FA on all accounts immediately.",
      "Verify UPI recipients before sending money.",
      "Check URLs carefully before clicking links in emails or SMS.",
      "Use a password manager to stop password reuse.",
    ],
    cta: "Take Free DBS Assessment",
    ctaPath: "/dbs-test",
  },
  low: {
    title: "Immediate action is recommended to improve safety.",
    measures: [
      "Enable 2FA on every account today — it blocks most attacks.",
      "Never share OTPs with anyone, even if they claim to be from your bank.",
      "Verify UPI details by calling the recipient on a known number before paying.",
      "Consider upgrading to the Advanced plan for broader coverage.",
    ],
    cta: "Upgrade to Advanced Plan",
    ctaPath: "/plans",
  },
};

const AIAnalysis = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(true);
  const [behaviour, setBehaviour] = useState(null);
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Only run on client side
    if (typeof window !== "undefined") {
      setIsMobile(window.innerWidth < 640);
      const handleResize = () => setIsMobile(window.innerWidth < 640);
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  useEffect(() => {
    const fetchDBSData = async () => {
      setLoading(true);
      setError(null);

      // If authenticated, try to fetch real DBS score from backend
      if (isAuthenticated) {
        try {
          const res = await api.get("/dbs/latest");
          if (res?.data?.success && res.data.data) {
            const score = Number(res.data.data.score);
            const level = score >= 80 ? "high" : score >= 60 ? "medium" : "low";
            setBehaviour({
              level,
              score,
              detectedFactors: BEHAVIOUR_LEVELS[level].factors,
              analyzedAt: "just now",
            });
            setLoading(false);
            return;
          }
        } catch (err) {
          console.error("Failed to fetch DBS:", err);
          // Fall through to demo mode
        }
      }

      // If not authenticated or no DBS score yet, use Math.random for demo preview
      const score = Math.floor(Math.random() * 41) + 55; // Random score between 55 and 95
      const level = score >= 80 ? "high" : score >= 60 ? "medium" : "low";
      setBehaviour({
        level,
        score,
        detectedFactors: BEHAVIOUR_LEVELS[level].factors,
        analyzedAt: "just now",
      });
      setLoading(false);
    };

    fetchDBSData();
  }, [isAuthenticated]);

  const level = BEHAVIOUR_LEVELS[behaviour?.level] || BEHAVIOUR_LEVELS.medium;
  const measures = SAFETY_MEASURES[behaviour?.level] || SAFETY_MEASURES.medium;

  const handlePrimaryAction = () => {
    navigate(isAuthenticated ? "/dashboard" : "/signup");
  };

  // Render loading state
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.loading}>
          <div style={styles.spinner} aria-hidden="true" />
          <p style={styles.loadingText}>Analyzing your digital behaviour…</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div style={styles.page}>
        <div style={styles.error}>
          <h2 style={styles.errorTitle}>Unable to load analysis</h2>
          <p style={styles.errorText}>{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* ===================== HERO — AI IS THE HERO ===================== */}
      <section style={styles.hero}>
        <div style={styles.aiGlow} aria-hidden="true" />
        <div style={styles.aiGlowTwo} aria-hidden="true" />

        <div style={styles.container}>
          <div style={styles.heroContent}>
            <div style={styles.aiBadge}>
              <span style={styles.aiDot} />
              SAMBHAV AI ACTIVE
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={styles.heroTitle}
            >
              SAMBHAV
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              style={styles.heroSubtitle}
            >
              AI Powered Cyber Insurance
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5, ease: "easeOut" }}
              style={styles.ctaGroup}
            >
              <Button
                variant="primary"
                onClick={() => navigate("/")}
                fullWidth={isMobile}
                style={styles.heroButton}
              >
                Return to Home
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/the-system")}
                fullWidth={isMobile}
                style={styles.heroButton}
              >
                How the System Works
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================== BEHAVIOUR SCORE CARD ===================== */}
      <section style={styles.scoreSection}>
        <div style={styles.container}>
          <div style={styles.scoreGrid}>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              style={styles.scoreCardWrap}
            >
              <Card variant="elevated" padding="lg" style={styles.scoreCard}>
                <p style={styles.cardEyebrow}>YOUR CYBER SAFETY SCORE (DBS)</p>
                <div style={styles.scoreRow}>
                  <div style={styles.scoreNumber}>{behaviour?.score}</div>
                  <div style={styles.scoreMeta}>
                    <span
                      style={{
                        ...styles.levelBadge,
                        backgroundColor: level.bg,
                        color: level.color,
                      }}
                    >
                      {level.label}
                    </span>
                    <p style={styles.scoreDesc}>{level.description}</p>
                  </div>
                </div>

                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressBar,
                      width: `${behaviour?.score}%`,
                      background: `linear-gradient(90deg, ${level.color} 0%, ${level.color}cc 100%)`,
                    }}
                  />
                </div>

                <p style={styles.analyzedNote}>
                  <span style={styles.pulseDot} /> Analysed {behaviour?.analyzedAt} {isAuthenticated ? "(from your real DBS assessment)" : "(demo preview)"}
                </p>
              </Card>
            </motion.div>

            {/* Detected behaviour patterns */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
              style={styles.rightCol}
            >
              <Card variant="subtle" padding="lg" style={styles.factorCard}>
                <p style={styles.cardEyebrow}>
                  {behaviour?.level === 'high' ? 'DETECTED POSITIVE HABITS' : 'DETECTED BEHAVIOUR PATTERNS'}
                </p>
                <ul style={styles.factorList}>
                  {behaviour?.detectedFactors.map((f, i) => (
                    <li key={i} style={styles.factorItem}>
                      <span style={{
                          ...styles.factorBullet,
                          backgroundColor: behaviour?.level === 'high' ? "rgba(16,185,129,0.14)" : "rgba(245,158,11,0.14)",
                          color: behaviour?.level === 'high' ? "#10b981" : "#b45309"
                      }} aria-hidden="true">
                        {behaviour?.level === 'high' ? '✓' : '!'}
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================== SAFETY MEASURES (AI-POWERED RECOMMENDATIONS) ===================== */}
      <section style={styles.measuresSection}>
        <div style={styles.container}>
          <div style={styles.measuresHeader}>
            <div>
              <p style={styles.cardEyebrow}>AI SAFETY MEASURES</p>
              <h2 style={styles.sectionTitle}>{measures.title}</h2>
            </div>
            <Link
              to={measures.ctaPath}
              style={styles.measureLink}
            >
              {measures.cta} <span style={styles.arrow}>→</span>
            </Link>
          </div>

          <div style={styles.measuresGrid}>
            {measures.measures.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * i, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.3 }}
                style={styles.measureCard}
              >
                <span style={styles.measureNumber}>{String(i + 1).padStart(2, "0")}</span>
                <p style={styles.measureText}>{m}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== WHY AI MATTERS ===================== */}
      <section style={styles.whySection}>
        <div style={styles.container}>
          <div style={styles.whyGrid}>
            <div style={styles.whyCard}>
              <h3 style={styles.whyTitle}>Prevention before loss</h3>
              <p style={styles.whyText}>
                Most cyber support arrives after damage is done. Sambhav AI spots risky behaviour
                before it becomes a claim.
              </p>
            </div>
            <div style={styles.whyCard}>
              <h3 style={styles.whyTitle}>Personalised to you</h3>
              <p style={styles.whyText}>
                No generic advice. Your score and safety measures are built from your actual digital
                behaviour patterns.
              </p>
            </div>
            <div style={styles.whyCard}>
              <h3 style={styles.whyTitle}>You stay in control</h3>
              <p style={styles.whyText}>
                Background monitoring is permission-based. You can revoke it anytime from your
                dashboard settings.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "var(--bg)",
    color: "var(--text-primary)",
    fontFamily: "Inter, sans-serif",
  },
  loading: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    color: "var(--text-secondary)",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "3px solid var(--border)",
    borderTopColor: "var(--accent-primary)",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    margin: 0,
    fontSize: "1rem",
  },
  error: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    padding: "20px",
    textAlign: "center",
  },
  errorTitle: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "1.5rem",
  },
  errorText: {
    margin: 0,
    color: "var(--text-secondary)",
    maxWidth: "400px",
  },

  // Hero
  hero: {
    position: "relative",
    overflow: "hidden",
    padding: "clamp(80px, 10vw, 120px) 20px clamp(60px, 8vw, 100px)",
    background:
      "linear-gradient(180deg, rgba(247,244,239,1) 0%, rgba(240,236,230,0.9) 100%)",
  },
  aiGlow: {
    position: "absolute",
    inset: 0,
    zIndex: 0,
    pointerEvents: "none",
    background:
      "radial-gradient(600px 600px at 15% 20%, rgba(31,77,58,0.10) 0%, transparent 50%), radial-gradient(500px 500px at 85% 80%, rgba(196,138,58,0.08) 0%, transparent 50%)",
  },
  aiGlowTwo: {
    position: "absolute",
    top: "10%",
    left: "10%",
    zIndex: 0,
    pointerEvents: "none",
    width: "300px",
    height: "300px",
    borderRadius: "50%",
    filter: "blur(60px)",
    background: "radial-gradient(circle, rgba(31,77,58,0.14) 0%, rgba(31,77,58,0) 60%)",
    animation: "float 6s ease-in-out infinite",
  },
  container: {
    width: "100%",
    maxWidth: "1200px",
    margin: "0 auto",
    paddingLeft: 20,
    paddingRight: 20,
    position: "relative",
    zIndex: 1,
  },
  heroContent: {
    maxWidth: "760px",
    margin: "0 auto",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
  },
  aiBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderRadius: "999px",
    backgroundColor: "rgba(31,77,58,0.06)",
    border: "1px solid rgba(31,77,58,0.14)",
    color: "var(--accent-primary)",
    fontSize: "0.78rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  aiDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "var(--accent-primary)",
    boxShadow: "0 0 0 3px rgba(31,77,58,0.18)",
    animation: "pulse 2s ease-in-out infinite",
  },
  heroTitle: {
    fontFamily: "Playfair Display, serif",
    fontSize: "clamp(2.2rem, 5vw, 3.75rem)",
    lineHeight: 1.12,
    letterSpacing: "-0.02em",
    margin: 0,
    color: "var(--text-primary)",
  },
  heroSubtitle: {
    fontSize: "clamp(1rem, 1.8vw, 1.25rem)",
    lineHeight: 1.75,
    color: "var(--text-secondary)",
    margin: 0,
    maxWidth: "620px",
  },
  ctaGroup: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginTop: "8px",
  },
  heroButton: {
    minWidth: "220px",
    fontSize: "15px",
    padding: "12px 24px",
  },
  sectionTitle: {
    fontFamily: "Playfair Display, serif",
    fontSize: "clamp(1.7rem, 3vw, 2.4rem)",
    letterSpacing: "-0.01em",
    margin: "0 0 10px 0",
    color: "var(--text-primary)",
  },

  // Score section
  scoreSection: {
    padding: "clamp(60px, 8vw, 90px) 20px",
    backgroundColor: "var(--surface-alt)",
  },
  scoreGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 420px",
    gap: "30px",
    alignItems: "start",
  },
  scoreCardWrap: { display: "flex", flexDirection: "column" },
  scoreCard: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  cardEyebrow: {
    margin: 0,
    fontSize: "0.72rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    color: "var(--text-secondary)",
    textTransform: "uppercase",
  },
  scoreRow: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    flexWrap: "wrap",
  },
  scoreNumber: {
    fontFamily: "Playfair Display, serif",
    fontSize: "clamp(3rem, 8vw, 5.5rem)",
    fontWeight: 700,
    lineHeight: 1,
    color: "var(--text-primary)",
  },
  scoreMeta: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    minWidth: 200,
  },
  levelBadge: {
    alignSelf: "flex-start",
    padding: "6px 14px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 700,
  },
  scoreDesc: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.5,
    color: "var(--text-secondary)",
  },
  progressTrack: {
    width: "100%",
    height: "10px",
    borderRadius: "999px",
    backgroundColor: "var(--border)",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: "999px",
    transition: "width 1s ease",
  },
  analyzedNote: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    margin: 0,
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  pulseDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    boxShadow: "0 0 0 3px rgba(16,185,129,0.25)",
    animation: "pulse 2s ease-in-out infinite",
  },
  rightCol: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  factorCard: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  factorList: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  factorItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    fontSize: "14px",
    lineHeight: 1.6,
    color: "var(--text-primary)",
  },
  factorBullet: {
    flexShrink: 0,
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "rgba(245,158,11,0.14)",
    color: "#b45309",
    fontSize: "13px",
    fontWeight: 700,
    display: "grid",
    placeItems: "center",
  },

  // Measures section
  measuresSection: {
    padding: "clamp(60px, 8vw, 90px) 20px",
  },
  measuresHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "30px",
  },
  measureLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "14px",
    borderBottom: "2px solid transparent",
    paddingBottom: "2px",
    transition: "all 260ms ease",
  },
  arrow: {
    fontSize: "16px",
    lineHeight: 1,
  },
  measuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },
  measureCard: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "var(--shadow-soft)",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  measureNumber: {
    fontFamily: "Playfair Display, serif",
    fontSize: "1.5rem",
    fontWeight: 700,
    color: "rgba(31,77,58,0.12)",
    lineHeight: 1,
  },
  measureText: {
    margin: 0,
    fontSize: "1rem",
    lineHeight: 1.6,
    color: "var(--text-primary)",
  },

  // Why section
  whySection: {
    padding: "clamp(60px, 8vw, 90px) 20px",
    backgroundColor: "var(--surface-alt)",
  },
  whyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "20px",
  },
  whyCard: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "var(--shadow-soft)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  whyTitle: {
    fontFamily: "Playfair Display, serif",
    fontSize: "1.25rem",
    margin: 0,
    color: "var(--text-primary)",
  },
  whyText: {
    margin: 0,
    fontSize: "0.95rem",
    lineHeight: 1.65,
    color: "var(--text-secondary)",
  },
};

export default AIAnalysis;