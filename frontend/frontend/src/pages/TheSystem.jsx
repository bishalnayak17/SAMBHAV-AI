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

const SYSTEM_LAYERS = [
  {
    title: "Behavioral Risk Awareness",
    text: "Sambhav surfaces behavior-based cyber risk signals so preventive action can happen early.",
  },
  {
    title: "Modular Protection",
    text: "Coverage is selected by usage pattern, not forced through a one-size-fits-all policy view.",
  },
  {
    title: "FIR-Light Claim Flow",
    text: "Routine incidents are designed for lower process friction and quicker structured handling.",
  },
  {
    title: "Trust by Design",
    text: "User states, review outcomes, and transitions remain visible to reduce uncertainty.",
  },
];

const OPERATIONAL_FLOW = [
  {
    stage: "DBS Assessment",
    text: "Users evaluate digital behavior and establish a baseline readiness score.",
  },
  {
    stage: "Plan Activation",
    text: "Protection is activated through a confirmation-first policy flow.",
  },
  {
    stage: "Claim Initiation",
    text: "Incidents are submitted with plan-aware coverage checks and structured fields.",
  },
  {
    stage: "Admin Review",
    text: "Status updates are role-controlled and tracked with audit history.",
  },
  {
    stage: "Receipt & Record",
    text: "Policy and receipt records remain retrievable for operational confidence.",
  },
];

const RELIABILITY_PRINCIPLES = [
  {
    title: "Transparent Status States",
    text: "Users and admins see explicit claim and protection states throughout the lifecycle.",
  },
  {
    title: "Role-Based Control",
    text: "Administrative actions are guarded by role checks to preserve operational boundaries.",
  },
  {
    title: "Auditable Review Trail",
    text: "Claim decisions remain reviewable via status history to support accountability.",
  },
];

const TheSystem = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <MotionSection style={styles.heroSection} {...revealUp}>
        <p style={styles.eyebrow}>THE SYSTEM</p>
        <h1 style={styles.heroTitle}>A prevention-first digital protection infrastructure.</h1>
        <p style={styles.heroText}>
          Sambhav is structured as an integrated loop where awareness, protection, and recovery
          operate together.
        </p>
        <div style={styles.actions}>
          <Button variant="primary" onClick={() => navigate("/login")}>
            Start with Login
          </Button>
          <Button variant="secondary" onClick={() => navigate("/plans")}>
            See Plans
          </Button>
        </div>
      </MotionSection>

      <section style={styles.section}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          CORE LAYERS
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Four system layers keep users stable before and after incidents.
        </MotionH2>
        <MotionDiv
          style={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {SYSTEM_LAYERS.map((item) => (
            <MotionDiv key={item.title} variants={staggerItem}>
              <Card variant="elevated" padding="lg" style={styles.layerCard}>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardText}>{item.text}</p>
              </Card>
            </MotionDiv>
          ))}
        </MotionDiv>
      </section>

      <section style={styles.sectionAlt}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          OPERATIONAL FLOW
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          From prevention signal to record completion in one coherent workflow.
        </MotionH2>
        <MotionDiv
          style={styles.timeline}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {OPERATIONAL_FLOW.map((step, index) => (
            <MotionArticle key={step.stage} style={styles.timelineItem} variants={staggerItem}>
              <span style={styles.timelineIndex}>{String(index + 1).padStart(2, "0")}</span>
              <div style={styles.timelineContent}>
                <h3 style={styles.timelineTitle}>{step.stage}</h3>
                <p style={styles.timelineText}>{step.text}</p>
              </div>
            </MotionArticle>
          ))}
        </MotionDiv>
      </section>

      <section style={styles.section}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          RELIABILITY PRINCIPLES
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Platform behavior is designed for governance and user confidence.
        </MotionH2>
        <MotionDiv
          style={styles.principlesGrid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {RELIABILITY_PRINCIPLES.map((item) => (
            <MotionDiv key={item.title} variants={staggerItem}>
              <Card variant="subtle" padding="lg" style={styles.principleCard}>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardText}>{item.text}</p>
              </Card>
            </MotionDiv>
          ))}
        </MotionDiv>
      </section>

      <MotionSection style={styles.ctaSection} {...gentleScaleIn}>
        <h2 style={styles.ctaTitle}>A system is only useful when users can trust every step.</h2>
        <p style={styles.ctaText}>
          Sambhav combines clear user flows, controlled operations, and retrievable records to keep
          protection practical.
        </p>
        <div style={styles.actions}>
          <Button variant="primary" onClick={() => navigate("/for-india")}>
            Why This Matters for India
          </Button>
          <Button variant="secondary" onClick={() => navigate("/login")}>
            Access the Platform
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
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "6px",
  },
  sectionTitle: {
    fontSize: "clamp(1.5rem, 2.7vw, 2.35rem)",
    maxWidth: "820px",
    letterSpacing: "-0.01em",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(235px, 1fr))",
    gap: "14px",
  },
  layerCard: {
    minHeight: "176px",
  },
  cardTitle: {
    fontSize: "1.1rem",
    marginBottom: "10px",
  },
  cardText: {
    fontSize: "0.95rem",
    lineHeight: 1.7,
  },
  timeline: {
    display: "grid",
    gap: "10px",
  },
  timelineItem: {
    border: "1px solid var(--border)",
    borderRadius: "12px",
    backgroundColor: "var(--surface)",
    boxShadow: "var(--shadow-soft)",
    padding: "14px",
    display: "grid",
    gridTemplateColumns: "minmax(56px, 80px) 1fr",
    gap: "10px",
    alignItems: "start",
  },
  timelineIndex: {
    color: "var(--accent-primary)",
    fontSize: "0.82rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
    paddingTop: "2px",
  },
  timelineContent: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  timelineTitle: {
    fontSize: "1rem",
  },
  timelineText: {
    fontSize: "0.93rem",
    lineHeight: 1.65,
  },
  principlesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "14px",
  },
  principleCard: {
    minHeight: "170px",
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
};

export default TheSystem;
