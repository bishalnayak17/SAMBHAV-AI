/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import AIChatWidget from "../components/ai/AIChatWidget";
import { useAuth } from "../context/AuthContext";
import AIAnalysis from "./AIAnalysis";

const CRISIS_POINTS = [
  {
    title: "Digital Expansion",
    text: "More families and businesses are becoming digitally active every month.",
  },
  {
    title: "Fraud Acceleration",
    text: "Fraud methods evolve faster than most users can realistically track.",
  },
  {
    title: "Protection Gap",
    text: "Most people still discover cyber support only after damage has happened.",
  },
];

const BROKEN_JOURNEY = [
  "Digital Activity",
  "Fraud Event",
  "Panic",
  "Claims Friction",
  "Distrust",
];

const SAMBHAV_SHIFT = [
  {
    title: "Prevention (DBS)",
    text: "Behavioral risk awareness before financial loss.",
  },
  {
    title: "Modular Protection",
    text: "Choose protection layers relevant to your real usage.",
  },
  {
    title: "FIR-Light Claims",
    text: "Low-friction claims for most routine digital incidents.",
  },
  {
    title: "Embedded Trust",
    text: "Clear system states, transparent timelines, and accountable support.",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <>
      {/* AI IS NOW THE ABSOLUTE MAIN HERO ON THE HOMEPAGE */}
      <AIAnalysis />

      <section style={styles.section}>
        <div style={styles.sectionInner}>
          <motion.p
            style={styles.eyebrow}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.35 }}
          >
            THE CRISIS
          </motion.p>

          <motion.h2
            style={styles.sectionTitle}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.35 }}
          >
            India's digital growth is outpacing household cyber preparedness.
          </motion.h2>

          <div style={styles.crisisGrid}>
            {CRISIS_POINTS.map((item, index) => (
              <motion.article
                key={item.title}
                style={styles.infoCard}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * index, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.3 }}
              >
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardText}>{item.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section style={styles.sectionAlt}>
        <div style={styles.sectionInner}>
          <motion.p
            style={styles.eyebrow}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.35 }}
          >
            BROKEN JOURNEY
          </motion.p>

          <motion.h2
            style={styles.sectionTitle}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.35 }}
          >
            Today's fraud response journey pushes users into confusion and delay.
          </motion.h2>

          <div style={styles.journeyGrid}>
            {BROKEN_JOURNEY.map((step, index) => (
              <motion.div
                key={step}
                style={styles.journeyStep}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * index, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.3 }}
              >
                <span style={styles.stepIndex}>{String(index + 1).padStart(2, "0")}</span>
                <h3 style={styles.stepTitle}>{step}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section style={styles.section}>
        <div style={styles.sectionInner}>
          <motion.p
            style={styles.eyebrow}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.35 }}
          >
            THE SAMBHAV SHIFT
          </motion.p>

          <motion.h2
            style={styles.sectionTitle}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.35 }}
          >
            A prevention-first system designed for everyday digital life.
          </motion.h2>

          <div style={styles.shiftGrid}>
            {SAMBHAV_SHIFT.map((layer, index) => (
              <motion.article
                key={layer.title}
                style={styles.layerCard}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * index, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.3 }}
              >
                <h3 style={styles.layerTitle}>{layer.title}</h3>
                <p style={styles.layerText}>{layer.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <div style={styles.aiWidget}>
        <AIChatWidget />
      </div>
    </>
  );
};

const styles = {
  section: {
    padding: "80px 20px",
  },
  sectionAlt: {
    padding: "80px 20px",
    backgroundColor: "var(--surface-alt)",
  },
  sectionInner: {
    width: "100%",
    maxWidth: "1120px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  eyebrow: {
    color: "var(--accent-primary)",
    fontSize: "0.82rem",
    letterSpacing: "0.12em",
    fontWeight: 700,
  },
  sectionTitle: {
    fontSize: "clamp(1.7rem, 3vw, 2.8rem)",
    letterSpacing: "-0.01em",
    maxWidth: "760px",
  },
  crisisGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  infoCard: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "var(--shadow-soft)",
    minHeight: "150px",
  },
  cardTitle: {
    fontSize: "1.1rem",
    marginBottom: "10px",
  },
  cardText: {
    fontSize: "0.95rem",
    lineHeight: "1.65",
  },
  journeyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  },
  journeyStep: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "16px",
    minHeight: "110px",
    boxShadow: "var(--shadow-soft)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "8px",
  },
  stepIndex: {
    color: "var(--accent-secondary)",
    fontSize: "0.78rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
  },
  stepTitle: {
    fontSize: "1rem",
  },
  shiftGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "14px",
  },
  layerCard: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "var(--shadow-soft)",
    minHeight: "160px",
  },
  layerTitle: {
    fontSize: "1.08rem",
    marginBottom: "10px",
  },
  layerText: {
    fontSize: "0.95rem",
    lineHeight: "1.65",
  },
};

export default Home;