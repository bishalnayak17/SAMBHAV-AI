import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Card from "../common/Card";
import Button from "../common/Button";
import api from "../../services/api";

const CRITERIA = [
  { key: "initial_assessment", label: "Initial DBS", points: 20 },
  { key: "suspicious_links", label: "Suspicious Links", points: 20 },
  { key: "website_safety", label: "Website Safety", points: 15 },
  { key: "device_security", label: "Device Security", points: 15 },
  { key: "download_safety", label: "Download Safety", points: 10 },
  { key: "account_security", label: "Account Security", points: 10 },
  { key: "consistency", label: "Consistency", points: 10 },
];

const scoreColor = (score) => {
  if (score < 40) return "#e74c3c";
  if (score < 55) return "#e67e22";
  if (score < 70) return "#f39c12";
  if (score < 85) return "#f1c40f";
  if (score < 95) return "#2ecc71";
  return "#27ae60";
};

// SVG radial gauge (0-100).
const RadialGauge = ({ value, label, size = 132, stroke = 12 }) => {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const color = scoreColor(clamped);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-alt)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.9s ease" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            textAlign: "center",
          }}
        >
          <div>
            <div style={{ fontSize: size * 0.24, fontWeight: 700, fontFamily: '"Playfair Display", serif', color }}>
              {clamped}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              / 100
            </div>
          </div>
        </div>
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{label}</span>
    </div>
  );
};

// Horizontal bar for a single criterion (score 0-100, or null = not monitored).
const CriterionBar = ({ label, points, score }) => {
  const monitored = score !== null && score !== undefined;
  const value = monitored ? Number(score) : 0;
  const color = monitored ? scoreColor(value) : "var(--border)";
  const pct = monitored ? Math.max(0, Math.min(100, value)) : 0;

  return (
    <div style={cStyles.row}>
      <div style={cStyles.rowTop}>
        <span style={cStyles.rowLabel}>{label}</span>
        <span style={{ ...cStyles.rowValue, color }}>
          {monitored ? `${value}/100` : "—"}
          <span style={cStyles.rowPoints}> · {points} pts</span>
        </span>
      </div>
      <div style={cStyles.track}>
        <div style={{ ...cStyles.fill, width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};

// Mini bar chart of DBS history over time.
const DbsTrend = ({ rows }) => {
  if (!rows || rows.length === 0) {
    return <p style={s.plain}>No DBS history available to plot.</p>;
  }
  const max = 100;
  return (
    <div>
      <div style={s.trendRow}>
        {rows.map((r) => {
          const v = Number(r.score) || 0;
          const h = Math.max(8, (v / max) * 100);
          return (
            <div key={r.id} style={s.trendCol} title={`${v}/100`}>
              <div style={s.trendValue}>{v}</div>
              <div style={{ ...s.trendBar, height: `${h}%`, backgroundColor: scoreColor(v) }} />
            </div>
          );
        })}
      </div>
      <div style={s.trendLabels}>
        {rows.map((r) => (
          <span key={r.id} style={s.trendLabel}>
            {new Date(r.createdAt).toLocaleDateString()}
          </span>
        ))}
      </div>
    </div>
  );
};

const cStyles = {
  row: { display: "flex", flexDirection: "column", gap: "4px" },
  rowTop: { display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-primary)" },
  rowLabel: { fontWeight: 500 },
  rowValue: { fontWeight: 700 },
  rowPoints: { color: "var(--text-secondary)", fontWeight: 400 },
  track: {
    height: "8px",
    borderRadius: "999px",
    backgroundColor: "var(--surface-alt)",
    overflow: "hidden",
    border: "1px solid var(--border)",
  },
  fill: { height: "100%", borderRadius: "999px", transition: "width 0.7s ease" },
};

const SambhavUserAnalysis = ({ userId, user, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        // Primary user data (dbs score + risk).
        const userRes = await api.get(`/admin/users/${userId}`);
        const profile = userRes.data.success ? userRes.data.user : null;

        // Latest DBS + history.
        let latestDBS = null;
        let dbsHistory = [];
        try {
          const dbsRes = await api.get(`/admin/users/${userId}/dbs`);
          if (dbsRes.data.success) latestDBS = dbsRes.data.latestDBS;
        } catch { /* optional */ }
        try {
          const histRes = await api.get(`/admin/users/${userId}/history`);
          if (histRes.data.success) dbsHistory = histRes.data.dbsHistory || [];
        } catch { /* optional */ }

        // Monitoring criteria (the "Analysed by Sambhav" breakdown).
        let monitoring = null;
        try {
          const monRes = await api.get(`/monitoring/summary/${userId}`);
          if (monRes.data.success) monitoring = monRes.data;
        } catch { /* optional */ }

        if (!mounted) return;
        setData({
          profile,
          latestDBS,
          dbsHistory,
          monitoring,
        });
      } catch (err) {
        if (mounted) setError(err?.response?.data?.message || err?.message || "Failed to analyse user.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [userId]);

  // Derive the DBS + risk values (prefer live fetch, fall back to table row).
  const dbsScore = data?.latestDBS?.score ?? user?.dbsScore ?? null;
  const riskScore = data?.profile?.riskScore ?? user?.riskScore ?? null;
  const riskLevel = data?.profile?.riskLevel ?? user?.riskLevel ?? null;
  const criteria = data?.monitoring?.criteria;

  const criterionByKey = (key) =>
    criteria?.find((c) => c.key === key) || null;

  return (
    <AnimatePresence>
      <div style={s.overlay} onClick={onClose}>
        <Card
          variant="elevated"
          padding="lg"
          style={s.modal}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={s.header}>
            <div>
              <h2 style={s.title}>
                Sambhav Analysis — {user?.name || `User #${userId}`}
              </h2>
              <p style={s.subtitle}>Graphical risk & digital-safety profile</p>
            </div>
            <Button type="button" variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>

          {loading ? (
            <div style={s.loading}>
              <div style={s.spinner} aria-hidden="true" />
              <p>Analysing with Sambhav…</p>
            </div>
          ) : null}

          {error ? (
            <p style={s.errorText}>{error}</p>
          ) : null}

          {!loading && !error && data ? (
            <div style={s.body}>
              {/* Gauges */}
              <div style={s.gaugeRow}>
                <RadialGauge
                  value={dbsScore}
                  label={dbsScore !== null ? `DBS Score · ${data.latestDBS?.status || user?.dbsStatus || ""}` : "DBS Not Assessed"}
                />
                <RadialGauge
                  value={riskScore}
                  label={`Risk Score · ${riskLevel || "Unknown"}`}
                />
              </div>

              {/* DBS criteria bars */}
              <div style={s.block}>
                <h3 style={s.blockTitle}>DBS Safety Criteria</h3>
                {criteria && criteria.length > 0 ? (
                  <div style={s.barGrid}>
                    {CRITERIA.map((c) => {
                      const mon = criterionByKey(c.key);
                      return (
                        <CriterionBar
                          key={c.key}
                          label={c.label}
                          points={c.points}
                          score={mon ? mon.score : null}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <p style={s.plain}>
                    No consent-gated monitoring criteria recorded for this user yet.
                    The DBS assessment score ({dbsScore ?? "not assessed"}) is shown above.
                  </p>
                )}
              </div>

              {/* DBS history trend */}
              <div style={s.block}>
                <h3 style={s.blockTitle}>DBS Score Trend</h3>
                <DbsTrend rows={(data.dbsHistory || []).slice().reverse()} />
              </div>

              <p style={s.disclaimer}>
                Analysed by Sambhav. Scores are derived from the user's consented
                digital-safety activity and DBS assessments.
              </p>
            </div>
          ) : null}
        </Card>
      </div>
    </AnimatePresence>
  );
};

const s = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(10, 24, 19, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    zIndex: 130,
  },
  modal: {
    width: "min(680px, 100%)",
    maxHeight: "88vh",
    overflowY: "auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    marginBottom: "8px",
  },
  title: { margin: "0 0 4px", fontSize: "1.25rem", color: "var(--text-primary)" },
  subtitle: { margin: 0, fontSize: "13px", color: "var(--text-secondary)" },
  loading: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    padding: "32px",
    color: "var(--text-secondary)",
  },
  spinner: {
    width: "28px",
    height: "28px",
    border: "3px solid var(--border)",
    borderTopColor: "var(--accent-primary)",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  errorText: { margin: "16px 0", color: "#dc2626", fontSize: "14px" },
  body: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  gaugeRow: {
    display: "flex",
    gap: "24px",
    justifyContent: "center",
    flexWrap: "wrap",
    padding: "8px 0",
  },
  block: { display: "flex", flexDirection: "column", gap: "12px" },
  blockTitle: {
    margin: 0,
    fontSize: "13px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "var(--accent-primary)",
  },
  barGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "14px",
  },
  trendRow: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-end",
    height: "160px",
    padding: "8px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "10px",
    border: "1px solid var(--border)",
  },
  trendCol: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
    height: "100%",
    justifyContent: "flex-end",
  },
  trendValue: { fontSize: "11px", fontWeight: 700, color: "var(--text-primary)" },
  trendBar: {
    width: "70%",
    borderRadius: "6px 6px 0 0",
    minHeight: "8px",
    transition: "height 0.7s ease",
  },
  trendLabels: {
    display: "flex",
    gap: "10px",
    marginTop: "8px",
  },
  trendLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: "10px",
    color: "var(--text-secondary)",
  },
  plain: { margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 },
  disclaimer: {
    margin: 0,
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontStyle: "italic",
  },
};

export default SambhavUserAnalysis;
