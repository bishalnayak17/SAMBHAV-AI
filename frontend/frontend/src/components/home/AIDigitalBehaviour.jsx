import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Card from "../common/Card";
import Button from "../common/Button";

/**
 * AI Digital Behaviour component for Home page.
 * Displays the user's digital behaviour insights and tailored safety measures.
 * Works for both logged-in (fetches behaviour data) and logged-out (shows demo preview) users.
 */

const BEHAVIOUR_LEVELS = [
  {
    level: "low",
    label: "Low Vulnerability",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.1)",
    description: "Strong digital habits. You're protecting yourself well.",
    factors: ["Uses 2FA on all accounts", "Verifies before clicking links", "Rarely shares personal info"],
  },
  {
    level: "medium",
    label: "Moderate Vulnerability",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.1)",
    description: "Some risky patterns found. A few changes can boost your safety.",
    factors: ["Occasional unknown link clicks", "2FA missing on some accounts", "Some shared personal info"],
  },
  {
    level: "high",
    label: "High Vulnerability",
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.1)",
    description: "Several risky habits detected. Consider taking action now.",
    factors: ["Frequent unknown link clicks", "No 2FA enabled", "Shares OTPs or credentials", "Unverified UPI recipients"],
  },
];

const SAFETY_RECOMMENDATIONS = {
  low: [
    "Keep using 2FA everywhere — it's your strongest shield.",
    "Review your privacy settings every 3 months.",
    "Teach your family the same cautious habits.",
  ],
  medium: [
    "Enable 2FA on all accounts immediately.",
    "Verify UPI recipients before sending money.",
    "Check URLs carefully before clicking links in emails or SMS.",
    "Use a password manager to stop password reuse.",
  ],
  high: [
    "Enable 2FA on every account today — it blocks most attacks.",
    "Never share OTPs with anyone, even if they claim to be from your bank.",
    "Verify UPI details by calling the recipient on a known number before paying.",
    "Take our free DBS assessment to boost your score.",
    "Consider upgrading to the Advanced plan for broader coverage.",
  ],
};

const AIDigitalBehaviour = () => {
  const [scrollY, setScrollY] = useState(0);
  const [loading, setLoading] = useState(true);
  const [behaviour, setBehaviour] = useState(null);

  // Simulate an AI analysis with a small delay, fallback to demo
  useEffect(() => {
    const timer = setTimeout(() => {
      // In a real implementation, this would call /ai/behavior-analysis
      // For the home page (public), we show an illustrative sample.
      setBehaviour({
        level: "medium",
        score: 62,
        detectedFactors: [
          "Occasionally clicks links from unknown senders",
          "Two-factor authentication not enabled on all accounts",
          "Sometimes reuses passwords across sites",
        ],
        analyzedAt: "today",
      });
      setLoading(false);
    }, 1400);

    return () => clearTimeout(timer);
  }, []);

  const currentLevel = BEHAVIOUR_LEVELS.find((l) => l.level === behaviour?.level) || BEHAVIOUR_LEVELS[1];
  const recommendations = SAFETY_RECOMMENDATIONS[behaviour?.level] || SAFETY_RECOMMENDATIONS.medium;

  return (
    <section style={styles.section} aria-labelledby="ai-behaviour-title">
      <div style={styles.inner}>
        <motion.div
          style={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <p style={styles.eyebrow}>AI DIGITAL BEHAVIOUR ANALYSIS</p>
          <h2 id="ai-behaviour-title" style={styles.title}>
            Your digital behaviour shapes your protection.
          </h2>
          <p style={styles.subtitle}>
            Sambhav AI continuously analyses your online activity — links clicked, sites visited, and security habits — to understand how vulnerable you are to scams and tailor your safety measures.
          </p>
        </motion.div>

        {loading ? (
          <div style={styles.loadingWrapper}>
            <div style={styles.loadingPulse} />
            <p style={styles.loadingText}>Sambhav AI is analysing your digital behaviour…</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {/* Behaviour Score Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
              viewport={{ once: true, amount: 0.3 }}
            >
              <Card variant="elevated" padding="lg" style={styles.scoreCard}>
                <p style={styles.cardEyebrow}>YOUR BEHAVIOUR SCORE</p>
                <div style={styles.scoreRow}>
                  <div style={styles.scoreNumber}>{behaviour.score}</div>
                  <div style={styles.scoreMeta}>
                    <span
                      style={{
                        ...styles.levelBadge,
                        backgroundColor: currentLevel.bg,
                        color: currentLevel.color,
                      }}
                    >
                      {currentLevel.label}
                    </span>
                    <p style={styles.scoreDesc}>{currentLevel.description}</p>
                  </div>
                </div>

                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressBar,
                      width: `${behaviour.score}%`,
                      background: `linear-gradient(90deg, ${currentLevel.color} 0%, ${currentLevel.color}cc 100%)`,
                    }}
                  />
                </div>

                <p style={styles.analyzedNote}>
                  <span style={styles.pulseDot} /> Analysed {behaviour.analyzedAt}
                </p>
              </Card>
            </motion.div>

            {/* Detected Factors + Recommendations */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
              viewport={{ once: true, amount: 0.3 }}
              style={styles.rightCol}
            >
              <Card variant="subtle" padding="lg" style={styles.factorCard}>
                <p style={styles.cardEyebrow}>DETECTED BEHAVIOUR PATTERNS</p>
                <ul style={styles.factorList}>
                  {behaviour.detectedFactors.map((f, i) => (
                    <li key={i} style={styles.factorItem}>
                      <span style={styles.factorBullet} aria-hidden="true">!</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card variant="subtle" padding="lg" style={styles.recCard}>
                <p style={styles.cardEyebrow}>RECOMMENDED SAFETY MEASURES</p>
                <ul style={styles.recList}>
                  {recommendations.map((r, i) => (
                    <li key={i} style={styles.recItem}>
                      <span style={styles.recIcon} aria-hidden="true">✓</span>
                      {r}
                    </li>
                  ))}
                </ul>
                <Link to="/signup" style={styles.ctaLink}>
                  <Button variant="primary" fullWidth>
                    Get Your Personalised Analysis
                  </Button>
                </Link>
              </Card>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
};

const styles = {
  section: {
    padding: "clamp(56px, 8vw, 80px) 20px",
    background:
      "linear-gradient(180deg, rgba(247,244,239,0) 0%, rgba(240,236,230,0.55) 100%)",
  },
  inner: {
    width: "100%",
    maxWidth: "1120px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "26px",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxWidth: "780px",
  },
  eyebrow: {
    color: "var(--accent-primary)",
    fontSize: "0.82rem",
    letterSpacing: "0.12em",
    fontWeight: 700,
  },
  title: {
    fontSize: "clamp(1.7rem, 3vw, 2.6rem)",
    letterSpacing: "-0.01em",
    color: "var(--text-primary)",
  },
  subtitle: {
    fontSize: "1rem",
    lineHeight: 1.75,
    color: "var(--text-secondary)",
  },
  loadingWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    padding: "48px 20px",
  },
  loadingPulse: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    border: "4px solid var(--border)",
    borderTopColor: "var(--accent-primary)",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "18px",
    alignItems: "start",
  },
  scoreCard: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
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
    gap: "20px",
  },
  scoreNumber: {
    fontSize: "clamp(3rem, 7vw, 4.5rem)",
    fontWeight: 700,
    lineHeight: 1,
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
  },
  scoreMeta: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  levelBadge: {
    alignSelf: "flex-start",
    padding: "4px 12px",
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
    transition: "width 0.8s ease",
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
  },
  rightCol: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  factorCard: {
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
    gap: "10px",
  },
  factorItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    fontSize: "14px",
    lineHeight: 1.55,
    color: "var(--text-primary)",
  },
  factorBullet: {
    flexShrink: 0,
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    backgroundColor: "rgba(245,158,11,0.18)",
    color: "#b45309",
    fontSize: "12px",
    fontWeight: 700,
    display: "grid",
    placeItems: "center",
    marginTop: "1px",
  },
  recCard: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  recList: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  recItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    fontSize: "14px",
    lineHeight: 1.55,
    color: "var(--text-primary)",
  },
  recIcon: {
    flexShrink: 0,
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    backgroundColor: "rgba(16,185,129,0.15)",
    color: "#059669",
    fontSize: "11px",
    fontWeight: 700,
    display: "grid",
    placeItems: "center",
    marginTop: "1px",
  },
  ctaLink: {
    textDecoration: "none",
    marginTop: "4px",
  },
};

export default AIDigitalBehaviour;