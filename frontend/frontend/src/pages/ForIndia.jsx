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

const DIGITAL_REALITY_CONTEXT = [
  {
    title: "Rapid Digital Adoption",
    text: "More households now depend on digital payments, commerce, and identity-linked services daily.",
  },
  {
    title: "Fraud Pattern Variability",
    text: "Fraud methods evolve quickly across channels, making one-time awareness insufficient.",
  },
  {
    title: "Support Friction",
    text: "Users need faster, clearer response pathways when incidents happen in real time.",
  },
];

const AUDIENCE_SEGMENTS = [
  {
    title: "Families",
    text: "Households need practical digital confidence, not complex process burden during panic moments.",
  },
  {
    title: "Students and Workers",
    text: "Digitally active users need prevention-first guidance early, before losses become normalized.",
  },
  {
    title: "Small Businesses",
    text: "SMEs require reliable claim handling without adding operational disruption to daily business flow.",
  },
  {
    title: "Institutions",
    text: "Public-scale trust depends on transparent systems, consistent decisions, and low-friction interfaces.",
  },
];

const DESIGN_PRIORITIES = [
  "Clear policy scope and coverage language",
  "Low-friction workflows for routine incidents",
  "Operational transparency through visible statuses",
  "Scalable trust signals for diverse user segments",
];

const ForIndia = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <MotionSection style={styles.heroSection} {...revealUp}>
        <p style={styles.eyebrow}>FOR INDIA</p>
        <h1 style={styles.heroTitle}>Built for real digital behavior at national scale.</h1>
        <p style={styles.heroText}>
          Sambhav is designed around India&apos;s operational reality where trust, speed, and clarity
          matter as much as coverage itself.
        </p>
      </MotionSection>

      <section style={styles.section}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          DIGITAL REALITY CONTEXT
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Protection must reflect how people actually transact and recover today.
        </MotionH2>

        <MotionDiv
          style={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {DIGITAL_REALITY_CONTEXT.map((item) => (
            <MotionDiv key={item.title} variants={staggerItem}>
              <Card variant="elevated" padding="lg" style={styles.contextCard}>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardText}>{item.text}</p>
              </Card>
            </MotionDiv>
          ))}
        </MotionDiv>
      </section>

      <section style={styles.sectionAlt}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          WHO THIS SERVES
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          A user-first system needs to work across households, youth, business, and institutions.
        </MotionH2>
        <MotionDiv
          style={styles.gridWide}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {AUDIENCE_SEGMENTS.map((item) => (
            <MotionDiv key={item.title} variants={staggerItem}>
              <Card variant="subtle" padding="lg" style={styles.segmentCard}>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardText}>{item.text}</p>
              </Card>
            </MotionDiv>
          ))}
        </MotionDiv>
      </section>

      <section style={styles.section}>
        <MotionP style={styles.eyebrow} {...revealUp}>
          DESIGN PRIORITIES
        </MotionP>
        <MotionH2 style={styles.sectionTitle} {...revealUp}>
          Operational design choices that make digital protection usable at scale.
        </MotionH2>
        <MotionDiv
          style={styles.priorityGrid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {DESIGN_PRIORITIES.map((item, index) => (
            <MotionArticle key={item} style={styles.priorityCard} variants={staggerItem}>
              <span style={styles.priorityIndex}>{String(index + 1).padStart(2, "0")}</span>
              <p style={styles.priorityText}>{item}</p>
            </MotionArticle>
          ))}
        </MotionDiv>
      </section>

      <MotionSection style={styles.closingSection} {...gentleScaleIn}>
        <h2 style={styles.closingTitle}>Not another policy page. A public confidence layer.</h2>
        <p style={styles.closingText}>
          Sambhav exists to make digital protection understandable, accountable, and resilient for
          everyday users.
        </p>
        <div style={styles.actions}>
          <Button variant="primary" onClick={() => navigate("/login")}>
            Start with Sambhav
          </Button>
          <Button variant="secondary" onClick={() => navigate("/why-sambhav")}>
            Explore Why Sambhav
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
    maxWidth: "820px",
    letterSpacing: "-0.01em",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "14px",
  },
  gridWide: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "14px",
  },
  contextCard: {
    minHeight: "166px",
  },
  segmentCard: {
    minHeight: "174px",
  },
  cardTitle: {
    fontSize: "1.1rem",
    marginBottom: "10px",
  },
  cardText: {
    fontSize: "0.95rem",
    lineHeight: 1.7,
  },
  priorityGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  priorityCard: {
    border: "1px solid var(--border)",
    borderRadius: "12px",
    backgroundColor: "var(--surface)",
    boxShadow: "var(--shadow-soft)",
    padding: "14px",
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
  },
  priorityIndex: {
    color: "var(--accent-primary)",
    fontSize: "0.8rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
    minWidth: "30px",
    paddingTop: "2px",
  },
  priorityText: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "0.93rem",
    lineHeight: 1.65,
    fontWeight: 500,
  },
  closingSection: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    boxShadow: "var(--shadow-soft)",
    padding: "clamp(22px, 4vw, 30px)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  closingTitle: {
    fontSize: "clamp(1.45rem, 2.5vw, 2rem)",
    maxWidth: "760px",
  },
  closingText: {
    fontSize: "0.98rem",
    lineHeight: 1.75,
    maxWidth: "760px",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "2px",
  },
};

export default ForIndia;
