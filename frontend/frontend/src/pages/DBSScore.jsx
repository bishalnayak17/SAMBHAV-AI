import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../components/common/Card";
import PageContainer from "../components/layout/PageContainer";
import SectionHeader from "../components/common/SectionHeader";
import api from "../services/api";

const BANDS = [
  { label: "VERY POOR", color: "#e74c3c", min: 0, max: 40 },
  { label: "POOR", color: "#e67e22", min: 40, max: 55 },
  { label: "FAIR", color: "#f39c12", min: 55, max: 70 },
  { label: "GOOD", color: "#f1c40f", min: 70, max: 85 },
  { label: "VERY GOOD", color: "#2ecc71", min: 85, max: 95 },
  { label: "EXCELLENT", color: "#27ae60", min: 95, max: 100 },
];

const labelForScore = (score) => {
  const s = Number(score) || 0;
  if (s < 40) return { label: "VERY POOR", color: "#e74c3c" };
  if (s < 55) return { label: "POOR", color: "#e67e22" };
  if (s < 70) return { label: "FAIR", color: "#f39c12" };
  if (s < 85) return { label: "GOOD", color: "#f1c40f" };
  if (s < 95) return { label: "VERY GOOD", color: "#2ecc71" };
  return { label: "EXCELLENT", color: "#27ae60" };
};

// Get color for a specific score position on the meter
const meterColorForScore = (score) => {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  if (s < 40) return "#e74c3c";
  if (s < 55) return "#e67e22";
  if (s < 70) return "#f39c12";
  if (s < 85) return "#f1c40f";
  if (s < 95) return "#2ecc71";
  return "#27ae60";
};

const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Gauge geometry: centre (130,125) radius 105, sweeping 180deg from left to right
const CX = 130;
const CY = 125;
const R = 105;

const polar = (score, radius) => {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const angle = (180 - (clamped / 100) * 180) * (Math.PI / 180);
  return {
    x: CX + radius * Math.cos(angle),
    y: CY - radius * Math.sin(angle)
  };
};

const arcPath = (score) => {
  const p = polar(score, R);
  return `M ${CX - R},${CY} A ${R},${R} 0 0,1 ${p.x},${p.y}`;
};

const DBSScore = () => {
  const [score, setScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needle, setNeedle] = useState(0);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [scoreRes, histRes] = await Promise.all([
        api.get("/dbs/latest"),
        api.get("/dbs/history"),
      ]);

      if (scoreRes?.data?.success === false) {
        throw new Error(scoreRes?.data?.message || "Failed to load latest DBS score.");
      }
      setScore(scoreRes?.data?.data || null);

      if (histRes?.data?.success === false) {
        throw new Error(histRes?.data?.message || "Failed to load DBS history.");
      }
      setHistory(histRes?.data?.data || []);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to load DBS data.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Animate the needle from 0 up to the real score (CIBIL-style sweep)
  useEffect(() => {
    const target = Number(score?.score) || 0;
    if (target <= 0 && score) {
      setNeedle(0);
      return;
    }
    let raf;
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setNeedle(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const currentScore = Number(score?.score) || 0;
  const currentStatus = labelForScore(currentScore);
  const needleColor = meterColorForScore(currentScore);
  const needleTip = polar(needle, R - 20);

  if (loading) {
    return (
      <PageContainer maxWidth="980px">
        <SectionHeader title="DBS Score" subtitle="View your Digital Behavioral Score and history." />
        <p style={styles.plain}>Loading your DBS score...</p>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer maxWidth="980px">
        <SectionHeader title="DBS Score" subtitle="View your Digital Behavioral Score and history." />
        <p style={styles.error}>{error}</p>
      </PageContainer>
    );
  }

  // No score yet → prompt to take the DBS test
  const hasScore = Boolean(score?.hasScore);
  if (!score || currentScore <= 0) {
    return (
      <PageContainer maxWidth="980px">
        <SectionHeader title="DBS Score" subtitle="View your Digital Behavioral Score and history." />

        <Card variant="elevated" padding="lg" style={styles.meterCard}>
          {/* Empty gauge */}
          <div style={styles.emptyMeter}>
            <div style={styles.emptyScore}>– / 100</div>
            <div style={styles.emptyStatus}>{hasScore ? "Score: 0" : "Not Assessed"}</div>
            <svg width="260" height="150" viewBox="0 0 260 150" style={styles.meterSvg}>
              <path
                d={arcPath(100)}
                stroke="#e2ddd7"
                strokeWidth="18"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p style={styles.emptyMessage}>
            You haven't taken the DBS test yet. Your Digital Behavioral Score helps us
            recommend the right protection plan for you.
          </p>
          <div style={styles.emptyActions}>
            <Link to="/dbs-test" style={styles.emptyButton}>
              Take DBS Test
            </Link>
          </div>
        </Card>

        {/* DBS Check History Table */}
        <Card variant="subtle" padding="md" style={styles.historyCard}>
          <SectionHeader title="DBS Check History" />
          <p style={styles.plain}>No history records found.</p>
        </Card>

        <div style={styles.backRow}>
          <Link to="/dashboard" style={styles.backLink}>
            ← Return to Dashboard
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="980px">
      <SectionHeader title="DBS Score" subtitle="View your Digital Behavioral Score and history." />

      <Card variant="elevated" padding="lg" style={styles.meterCard}>
        {/* Status bands bar */}
        <div style={styles.bandsBar}>
          {BANDS.map((band) => (
            <div
              key={band.label}
              style={{
                ...styles.band,
                backgroundColor: band.color,
                flexGrow: band.max - band.min,
              }}
            >
              {band.label}
            </div>
          ))}
        </div>

        {/* Big score */}
        <div style={styles.scoreRow}>
          <span style={styles.scoreValue}>{currentScore}</span>
          <span style={styles.scoreUnit}>/ 100</span>
        </div>

        {/* Rounded semicircular gauge */}
        <div style={styles.meterWrapper}>
          <svg width="260" height="150" viewBox="0 0 260 150" style={styles.meterSvg}>
            {/* Track */}
            <path
              d={arcPath(100)}
              stroke="#e2ddd7"
              strokeWidth="18"
              fill="none"
              strokeLinecap="round"
            />
            {/* Colored progress arc */}
            <path
              d={arcPath(Math.max(1, needle))}
              stroke={needleColor}
              strokeWidth="18"
              fill="none"
              strokeLinecap="round"
              style={{ transition: "stroke 0.3s ease" }}
            />
            {/* Needle */}
            <line
              x1={CX}
              y1={CY}
              x2={needleTip.x}
              y2={needleTip.y}
              stroke={needleColor}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Pivot */}
            <circle cx={CX} cy={CY} r="9" fill={needleColor} />
            <circle cx={CX} cy={CY} r="4" fill="#f7f4ef" />
          </svg>

          <div style={{ ...styles.meterLabel, color: currentStatus.color }}>
            {currentStatus.label}
          </div>
        </div>
      </Card>

      {/* AI Summary */}
      {score?.ai_analysis?.summary && (
        <div style={styles.aiSummaryCard}>
          <p style={styles.aiSummaryTitle}>AI Summary</p>
          <p style={styles.aiSummaryText}>{score.ai_analysis.summary}</p>
          {score.ai_analysis.source && (
            <p style={styles.aiSource}>
              Source: {score.ai_analysis.source === "groq" ? "Groq AI" : "Local fallback"} •
              Confidence: {Math.round((score.ai_analysis.confidence || 0) * 100)}%
            </p>
          )}
        </div>
      )}

      {/* DBS Check History Table */}
      <Card variant="subtle" padding="md" style={styles.historyCard}>
        <SectionHeader title="DBS Check History" />
        {history.length > 0 ? (
          <table style={styles.historyTable}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Score</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>AI Summary</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => {
                const st = labelForScore(item.score);
                return (
                  <tr key={item.id || item.created_at} style={styles.historyRow}>
                    <td style={styles.td}>{formatDate(item.created_at)}</td>
                    <td style={styles.td}>{item.score} / 100</td>
                    <td style={{ ...styles.td, color: st.color, fontWeight: 600 }}>
                      {st.label}
                    </td>
                    <td style={styles.td}>
                      {item.ai_summary || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p style={styles.plain}>No history records found.</p>
        )}
      </Card>

      <div style={styles.backRow}>
        <Link to="/dashboard" style={styles.backLink}>
          ← Return to Dashboard
        </Link>
      </div>
    </PageContainer>
  );
};

const styles = {
  meterCard: {
    borderTop: "4px solid var(--accent-primary)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  bandsBar: {
    display: "flex",
    width: "100%",
    height: "22px",
    borderRadius: "6px",
    overflow: "hidden",
    marginBottom: "20px",
  },
  band: {
    color: "#fff",
    fontSize: "10px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
  scoreRow: {
    display: "flex",
    alignItems: "baseline",
    marginBottom: "4px",
  },
  scoreValue: {
    fontSize: "3.5rem",
    fontWeight: 700,
    color: "var(--text-primary)",
    lineHeight: 1,
    letterSpacing: "-0.03em",
  },
  scoreUnit: {
    fontSize: "1.25rem",
    fontWeight: 600,
    color: "var(--text-secondary)",
    marginLeft: "6px",
  },
  meterWrapper: {
    position: "relative",
    width: "260px",
    marginBottom: "12px",
  },
  meterSvg: {
    display: "block",
  },
  meterLabel: {
    position: "absolute",
    bottom: "34px",
    left: "50%",
    transform: "translateX(-50%)",
    fontSize: "13px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  aiSummaryCard: {
    marginTop: "16px",
    padding: "14px",
    borderRadius: "8px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
  },
  emptyMeter: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "24px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  emptyScore: {
    fontSize: "4rem",
    fontWeight: "bold",
    color: "var(--text-primary)",
    marginBottom: "16px",
  },
  emptyStatus: {
    fontSize: "1.5rem",
    fontWeight: 600,
    color: "var(--text-secondary)",
    marginBottom: "16px",
  },
  emptyMessage: {
    margin: "16px 0",
    color: "var(--text-primary)",
    fontSize: "14px",
    textAlign: "center",
  },
  emptyButton: {
    marginTop: "16px",
    padding: "12px 24px",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    borderRadius: "8px",
    textAlign: "center",
    fontWeight: 600,
    display: "block",
  },
  aiSummaryTitle: {
    margin: "0 0 6px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--accent-primary)",
  },
  aiSummaryText: {
    margin: "0 0 8px",
    fontSize: "14px",
    lineHeight: 1.55,
    color: "var(--text-primary)",
  },
  aiSource: {
    margin: 0,
    fontSize: "11px",
    fontStyle: "italic",
    color: "var(--text-secondary)",
  },
  historyCard: {
    marginTop: "16px",
    borderLeft: "4px solid var(--accent-primary)",
  },
  historyTable: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "12px",
  },
  th: {
    textAlign: "left",
    padding: "8px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "var(--text-secondary)",
    borderBottom: "1px solid var(--border)",
  },
  historyRow: {
    borderBottom: "1px solid var(--border)",
  },
  td: {
    padding: "10px 8px",
    fontSize: "14px",
    color: "var(--text-primary)",
  },
  plain: {
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
  },
  emptyActions: {
    display: "flex",
    justifyContent: "center",
    width: "100%",
  },
  backRow: {
    textAlign: "center",
    marginTop: "24px",
  },
  backLink: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "14px",
  },
};

export default DBSScore;