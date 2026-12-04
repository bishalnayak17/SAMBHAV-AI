import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import {
  gentleScaleIn,
  revealUp,
  staggerContainer,
  staggerItem,
} from "../constants/motionPresets";

const MotionSection = motion.section;
const MotionDiv = motion.div;
const MotionArticle = motion.article;
const MotionP = motion.p;
const MotionH2 = motion.h2;

const DIFFERENTIATORS = [
  {
    title: "Prevention Before Loss",
    legacy: "Most systems activate only after an incident is reported.",
    sambhav: "DBS-led awareness helps reduce avoidable exposure before fraud escalates.",
  },
  {
    title: "Modular, Not Monolithic",
    legacy: "Users are pushed into fixed bundles that often mismatch real behavior.",
    sambhav: "Protection modules map to actual digital usage and practical risk priorities.",
  },
  {
    title: "FIR-Light by Default",
    legacy: "Claims frequently begin with documentation friction and long uncertainty.",
    sambhav: "Routine incidents are handled with lower-friction workflows and visible state clarity.",
  },
];

const TRUST_ARCHITECTURE = [
  {
    title: "Clarity by Default",
    text: "Users see what is covered, what is pending, and what action is required at each stage.",
  },
  {
    title: "Accountable Operations",
    text: "Claim transitions are role-governed and review outcomes stay operationally traceable.",
  },
  {
    title: "Low-Friction Execution",
    text: "Core steps are intentionally short so confidence is preserved during stressful incidents.",
  },
];

const JOURNEY_STEPS = [
  {
    title: "Assess",
    text: "Understand behavior risk with DBS before an incident occurs.",
  },
  {
    title: "Protect",
    text: "Activate a plan aligned to real digital usage.",
  },
  {
    title: "Respond",
    text: "Raise structured claims with clear status progression.",
  },
  {
    title: "Resolve",
    text: "Close with decision visibility and record integrity.",
  },
];

const WhySambhav = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <MotionSection style={styles.heroSection} {...revealUp}>
        <p style={styles.eyebrow}>WHY SAMBHAV</p>
        <h1 style={styles.heroTitle}>A calmer, clearer model for digital protection.</h1>
        <p style={styles.heroText}>
          Sambhav is designed to reduce uncertainty, shorten response loops, and keep users
          operationally confident.
        </p>
      </MotionSection>

      <section style={styles.section}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          SYSTEM DIFFERENCE
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Practical protection should feel stable before and after incidents.
        </MotionH2>

        <div style={styles.stack}>
          {DIFFERENTIATORS.map((item, index) => (
            <MotionDiv
              key={item.title}
              {...revealUp}
              transition={{ ...revealUp.transition, delay: 0.04 * index }}
            >
              <Card variant="elevated" padding="lg" style={styles.compareCard}>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <div style={styles.compareGrid}>
                  <div style={styles.compareCol}>
                    <p style={styles.compareLabel}>Conventional flow</p>
                    <p style={styles.compareText}>{item.legacy}</p>
                  </div>
                  <div style={styles.compareCol}>
                    <p style={styles.compareLabelAccent}>Sambhav flow</p>
                    <p style={styles.compareText}>{item.sambhav}</p>
                  </div>
                </div>
              </Card>
            </MotionDiv>
          ))}
        </div>
      </section>

      <section style={styles.sectionAlt}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          TRUST ARCHITECTURE
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Built to keep digital protection understandable under pressure.
        </MotionH2>
        <MotionDiv
          style={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {TRUST_ARCHITECTURE.map((item) => (
            <MotionDiv key={item.title} variants={staggerItem}>
              <Card variant="subtle" padding="lg" style={styles.archCard}>
                <h3 style={styles.archTitle}>{item.title}</h3>
                <p style={styles.archText}>{item.text}</p>
              </Card>
            </MotionDiv>
          ))}
        </MotionDiv>
      </section>

      <section style={styles.section}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          JOURNEY CONFIDENCE FLOW
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Assess, protect, respond, and resolve in one coherent sequence.
        </MotionH2>

        <MotionDiv
          style={styles.flowGrid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {JOURNEY_STEPS.map((item, index) => (
            <MotionArticle key={item.title} style={styles.flowCard} variants={staggerItem}>
              <span style={styles.stepIndex}>{String(index + 1).padStart(2, "0")}</span>
              <h3 style={styles.flowTitle}>{item.title}</h3>
              <p style={styles.flowText}>{item.text}</p>
            </MotionArticle>
          ))}
        </MotionDiv>
      </section>

      <MotionSection style={styles.ctaSection} {...gentleScaleIn}>
        <h2 style={styles.ctaTitle}>Choose a system that protects confidence, not just incidents.</h2>
        <p style={styles.ctaText}>
          Sambhav combines prevention, modular protection, and transparent operations into one
          practical user journey.
        </p>
        <div style={styles.actions}>
          <Button variant="primary" onClick={() => navigate("/login")}>
            Start with Sambhav
          </Button>
          <Button variant="secondary" onClick={() => navigate("/the-system")}>
            View The System
          </Button>
        </div>
      </MotionSection>
    </div>
  );
};

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    paddingTop: "28px",
    paddingBottom: "64px",
  },
  heroSection: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    padding: "24px 0",
  },
  section: {
    padding: "clamp(56px, 8vw, 80px) 0",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  sectionAlt: {
    padding: "clamp(56px, 8vw, 80px) 22px",
    margin: "0 -20px",
    backgroundColor: "var(--surface-alt)",
    borderTop: "1px solid var(--border)",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  eyebrow: {
    color: "var(--accent-primary)",
    letterSpacing: "0.12em",
    fontSize: "0.82rem",
    fontWeight: 700,
  },
  heroTitle: {
    fontSize: "clamp(2rem, 4vw, 3.2rem)",
    letterSpacing: "-0.02em",
    maxWidth: "820px",
  },
  heroText: {
    fontSize: "1rem",
    lineHeight: "1.8",
    maxWidth: "760px",
  },
  sectionTitle: {
    fontSize: "clamp(1.5rem, 2.7vw, 2.35rem)",
    maxWidth: "800px",
    letterSpacing: "-0.01em",
  },
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  compareCard: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  cardTitle: {
    fontSize: "1.16rem",
  },
  compareGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "12px",
  },
  compareCol: {
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "12px",
  },
  compareLabel: {
    color: "var(--text-secondary)",
    fontWeight: 700,
    marginBottom: "6px",
  },
  compareLabelAccent: {
    color: "var(--accent-primary)",
    fontWeight: 700,
    marginBottom: "6px",
  },
  compareText: {
    lineHeight: 1.7,
    fontSize: "0.95rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "14px",
  },
  archCard: {
    minHeight: "164px",
  },
  archTitle: {
    fontSize: "1.08rem",
    marginBottom: "10px",
  },
  archText: {
    fontSize: "0.95rem",
    lineHeight: 1.7,
  },
  flowGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "12px",
  },
  flowCard: {
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    borderRadius: "12px",
    boxShadow: "var(--shadow-soft)",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  stepIndex: {
    color: "var(--accent-primary)",
    fontSize: "0.78rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
  },
  flowTitle: {
    fontSize: "1rem",
  },
  flowText: {
    fontSize: "0.92rem",
    lineHeight: 1.65,
  },
  ctaSection: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    boxShadow: "var(--shadow-soft)",
    padding: "clamp(22px, 4vw, 30px)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  ctaTitle: {
    fontSize: "clamp(1.45rem, 2.5vw, 2rem)",
    maxWidth: "760px",
  },
  ctaText: {
    fontSize: "0.98rem",
    lineHeight: 1.75,
    maxWidth: "760px",
  },
  actions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "2px",
  },
};

export default WhySambhav;
