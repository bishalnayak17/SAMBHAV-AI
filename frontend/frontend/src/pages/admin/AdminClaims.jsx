import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import PageContainer from "../../components/layout/PageContainer";
import SectionHeader from "../../components/common/SectionHeader";
import api from "../../services/api";
import AIClaimAnalysis from "../../components/ai/AIClaimAnalysis";
import AIChatAssistant from "../../components/ai/AIChatAssistant";

const FINAL_STATUSES = new Set(["approved", "rejected"]);

const STATUS_STYLES = {
  submitted: { backgroundColor: "rgba(83, 91, 99, 0.16)", color: "#3f464c" },
  under_review: { backgroundColor: "rgba(196, 138, 58, 0.18)", color: "#8a5c1f" },
  approved: { backgroundColor: "rgba(31, 77, 58, 0.16)", color: "#14563f" },
  rejected: { backgroundColor: "rgba(161, 39, 39, 0.14)", color: "#8c2222" },
};

const STATUS_ACTIONS = {
  submitted: [{ label: "Move to Review", status: "under_review", variant: "secondary" }],
  under_review: [
    { label: "Approve", status: "approved", variant: "primary" },
    { label: "Reject", status: "rejected", variant: "danger" },
  ],
};

const getStatusStyle = (status) => STATUS_STYLES[status] || STATUS_STYLES.submitted;
const getStatusLabel = (status) =>
  String(status || "submitted")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const formatCurrency = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "INR -";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numeric);
};

const getRiskColor = (level) => {
  const colors = {
    low: "#2ecc71",
    medium: "#f1c40f",
    high: "#e74c3c",
    very_poor: "#e74c3c",
    poor: "#e67e22",
    fair: "#f39c12",
    good: "#f1c40f",
    very_good: "#2ecc71",
    excellent: "#27ae60",
  };
  return colors[level] || "#95a5a6";
};

const AdminClaims = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoadingById, setActionLoadingById] = useState({});
  const [adminNoteById, setAdminNoteById] = useState({});
  const [historyModal, setHistoryModal] = useState({
    open: false,
    claim: null,
    loading: false,
    error: "",
    rows: [],
  });
  const [aiAnalysisModal, setAiAnalysisModal] = useState({ open: false, claim: null });
  const [detailClaimId, setDetailClaimId] = useState(null);
  const [backgroundCheck, setBackgroundCheck] = useState({ claimId: null, loading: false, error: "", report: null });

  const fetchClaims = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/admin/claims");
      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Failed to load claims.");
      }

      const rows = Array.isArray(res?.data?.data) ? res.data.data : [];
      setClaims(rows);

      setAdminNoteById((prev) => {
        const next = { ...prev };
        rows.forEach((claim) => {
          if (next[claim.id] === undefined) {
            next[claim.id] = claim.admin_note || "";
          }
        });
        return next;
      });
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to load claims.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const handleNoteChange = (claimId, value) => {
    setAdminNoteById((prev) => ({ ...prev, [claimId]: value }));
  };

  const setActionLoading = (claimId, loadingState) => {
    setActionLoadingById((prev) => ({ ...prev, [claimId]: loadingState }));
  };

  const handleStatusUpdate = async (claim, nextStatus) => {
    if (FINAL_STATUSES.has(claim.status)) return;
    if (actionLoadingById[claim.id]) return;

    try {
      setActionError("");
      setActionLoading(claim.id, true);

      const adminNote = (adminNoteById[claim.id] || "").trim();
      const res = await api.patch(`/admin/claims/${claim.id}/status`, {
        status: nextStatus,
        adminNote: adminNote || null,
      });

      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Failed to update claim status.");
      }

      await fetchClaims();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to update claim status.";
      setActionError(message);
    } finally {
      setActionLoading(claim.id, false);
    }
  };

  const runBackgroundCheck = async (claim) => {
    try {
      setBackgroundCheck({ claimId: claim.id, loading: true, error: "", report: null });
      const res = await api.post(`/admin/claims/${claim.id}/background-check`);
      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Background check failed.");
      }
      setBackgroundCheck({ claimId: claim.id, loading: false, error: "", report: res.data.report });
      // Refresh the list so the background_check flag + timestamp populate.
      await fetchClaims();
    } catch (err) {
      setBackgroundCheck({
        claimId: claim.id,
        loading: false,
        error: err?.response?.data?.message || err?.message || "Background check failed.",
        report: null,
      });
    }
  };

  const openHistory = async (claim) => {
    setHistoryModal({ open: true, claim, loading: true, error: "", rows: [] });
    try {
      const res = await api.get(`/admin/claims/${claim.id}/history`);
      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Failed to load claim history.");
      }
      const rows = Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : [];
      setHistoryModal((prev) => ({ ...prev, loading: false, rows }));
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to load claim history.";
      setHistoryModal((prev) => ({ ...prev, loading: false, error: message }));
    }
  };

  const closeHistory = () => {
    setHistoryModal({ open: false, claim: null, loading: false, error: "", rows: [] });
  };

  const openDetail = (claim) => {
    setDetailClaimId(claim.id);
    runBackgroundCheck(claim);
  };

  return (
    <PageContainer>
      <SectionHeader
        title="All Claims"
        subtitle="Every claim filed by users, with the linked policy, filing date, and review controls."
      />

      {loading ? <p style={styles.message}>Loading claims...</p> : null}
      {error ? <p style={styles.error}>{error}</p> : null}
      {actionError ? <p style={styles.error}>{actionError}</p> : null}

      {!loading && !error ? (
        claims.length ? (
          <div style={styles.list}>
            {claims.map((claim) => {
              const isFinal = FINAL_STATUSES.has(claim.status);
              const isActionLoading = Boolean(actionLoadingById[claim.id]);
              const availableActions = STATUS_ACTIONS[claim.status] || [];
              const isDetailOpen = detailClaimId === claim.id;

              return (
                <Card key={claim.id} variant="elevated" padding="lg" style={styles.card}>
                  <div style={styles.topRow}>
                    <p style={styles.claimId}>Claim #{claim.id}</p>
                    <span style={{ ...styles.statusBadge, ...getStatusStyle(claim.status) }}>
                      {getStatusLabel(claim.status)}
                    </span>
                  </div>

                  <div style={styles.middle}>
                    <p style={styles.amount}>{formatCurrency(claim.amount)}</p>
                    <p style={styles.incident}>{(claim.incident_type || "").replace(/_/g, " ")}</p>
                  </div>

                  {/* New: policy type + filing date + holder risk */}
                  <div style={styles.metaGrid}>
                    <div style={styles.metaItem}>
                      <span style={styles.metaLabel}>Policy</span>
                      <span style={styles.metaValue}>{claim.policy_plan}</span>
                    </div>
                    <div style={styles.metaItem}>
                      <span style={styles.metaLabel}>Filed</span>
                      <span style={styles.metaValue}>{formatDate(claim.created_at)}</span>
                    </div>
                    <div style={styles.metaItem}>
                      <span style={styles.metaLabel}>Holder</span>
                      <span style={styles.metaValue}>
                        {claim.user_name || `User #${claim.user_id}`}
                      </span>
                    </div>
                    <div style={styles.metaItem}>
                      <span style={styles.metaLabel}>Risk</span>
                      <span style={{ ...styles.metaValue, color: getRiskColor(claim.risk_level), fontWeight: 700 }}>
                        {(claim.risk_level || "low").toUpperCase()}
                        {claim.dbsScore !== null && claim.dbsScore !== undefined ? ` · DBS ${claim.dbsScore}` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div style={styles.controls}>
                    <label htmlFor={`admin-note-${claim.id}`} style={styles.noteLabel}>
                      Admin Note
                    </label>
                    <textarea
                      id={`admin-note-${claim.id}`}
                      value={adminNoteById[claim.id] ?? claim.admin_note ?? ""}
                      onChange={(e) => handleNoteChange(claim.id, e.target.value)}
                      style={styles.noteInput}
                      placeholder="Optional review note"
                      disabled={isFinal || isActionLoading}
                    />
                    <p style={styles.noteHint}>Note is saved with the next status update.</p>

                    <div style={styles.actionRow}>
                      {!claim.background_check && !isFinal ? (
                        <span style={styles.bgCheckHint}>
                          Run “Proceed for Background Check” before approving or rejecting.
                        </span>
                      ) : null}
                      {availableActions.map((action) => (
                        <Button
                          key={action.status}
                          type="button"
                          variant={action.variant}
                          onClick={() => handleStatusUpdate(claim, action.status)}
                          loading={isActionLoading}
                          disabled={isActionLoading || isFinal || !claim.background_check}
                        >
                          {action.label}
                        </Button>
                      ))}

                      {!availableActions.length ? (
                        <Button type="button" variant="ghost" disabled>
                          Finalized
                        </Button>
                      ) : null}

                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => openHistory(claim)}
                        disabled={isActionLoading}
                      >
                        View History
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => openDetail(claim)}
                        style={styles.viewButton}
                      >
                        {isDetailOpen ? "Hide Details" : "View"}
                      </Button>

                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setAiAnalysisModal({ open: true, claim })}
                        disabled={isActionLoading}
                        style={styles.aiButton}
                      >
                        Sambhav AI Analysis
                      </Button>

                      {claim.background_check || (backgroundCheck.claimId === claim.id && backgroundCheck.report) ? (
                        <div style={styles.bgCheckDone}>
                          <span style={styles.bgCheckDoneIcon} aria-hidden="true">✓</span>
                          Proceeded for Background Check
                          {claim.background_check_at ? (
                            <span style={styles.bgCheckDoneMeta}>
                              · {formatDate(claim.background_check_at)}
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="primary"
                          onClick={() => runBackgroundCheck(claim)}
                          loading={backgroundCheck.claimId === claim.id && backgroundCheck.loading}
                          style={styles.bgCheckButton}
                        >
                          Proceed for Background Check
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Bottom metadata */}
                  <div style={styles.bottom}>
                    <p style={styles.meta}>Policy ID: {claim.policy_id || "—"}</p>
                    <p style={styles.meta}>User ID: {claim.user_id}</p>
                    <p style={styles.meta}>Created: {formatDate(claim.created_at)}</p>
                    <p style={styles.meta}>Reviewed By: {claim.reviewed_by || "-"}</p>
                    <p style={styles.meta}>Reviewed At: {formatDate(claim.reviewed_at)}</p>
                  </div>

                  {/* Detail + Background Check panel */}
                  <AnimatePresence>
                    {isDetailOpen ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        style={styles.detailPanel}
                      >
                        <h4 style={styles.detailTitle}>Claim Details & Background Check</h4>
                        <p style={styles.description}>{claim.description || "No description provided."}</p>

                        <div style={styles.bgCheckBlock}>
                          <h4 style={styles.detailSubTitle}>Background Check</h4>
                          {backgroundCheck.claimId === claim.id && backgroundCheck.loading ? (
                            <p style={styles.message}>Running background check…</p>
                          ) : backgroundCheck.claimId === claim.id && backgroundCheck.error ? (
                            <p style={styles.error}>{backgroundCheck.error}</p>
                          ) : backgroundCheck.claimId === claim.id && backgroundCheck.report ? (
                            <BackgroundReport report={backgroundCheck.report} />
                          ) : (
                            <p style={styles.plain}>
                              No background check run yet for this claim. Click “Proceed for Background Check”.
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card variant="subtle" padding="lg">
            <p style={styles.message}>No claims found.</p>
          </Card>
        )
      ) : null}

      {/* History modal */}
      {historyModal.open ? (
        <div style={styles.modalOverlay} onClick={closeHistory}>
          <Card variant="elevated" padding="lg" style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Claim #{historyModal.claim?.id} History</h2>
              <Button type="button" variant="ghost" onClick={closeHistory}>
                Close
              </Button>
            </div>

            {historyModal.loading ? <p style={styles.message}>Loading history...</p> : null}
            {historyModal.error ? <p style={styles.error}>{historyModal.error}</p> : null}

            {!historyModal.loading && !historyModal.error ? (
              historyModal.rows.length ? (
                <div style={styles.timeline}>
                  {historyModal.rows.map((entry, index) => (
                    <div key={entry.id} style={styles.timelineRow}>
                      <div style={styles.timelineRail}>
                        <span style={styles.timelineDot} />
                        {index < historyModal.rows.length - 1 ? <span style={styles.timelineLine} /> : null}
                      </div>
                      <div style={styles.timelineCopy}>
                        <p style={styles.timelineStatus}>
                          {getStatusLabel(entry.previous_status)} to {getStatusLabel(entry.new_status)}
                        </p>
                        <p style={styles.timelineMeta}>
                          Changed by Admin #{entry.changed_by || "-"} on {formatDate(entry.changed_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={styles.message}>No status transitions recorded yet.</p>
              )
            ) : null}
          </Card>
        </div>
      ) : null}

      {/* AI analysis modal */}
      <AnimatePresence>
        {aiAnalysisModal.open && aiAnalysisModal.claim && (
          <div
            style={styles.modalOverlay}
            onClick={() => setAiAnalysisModal({ open: false, claim: null })}
          >
            <Card
              variant="elevated"
              padding="lg"
              style={styles.aiModalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>
                  Sambhav AI Analysis — Claim #{aiAnalysisModal.claim.id}
                </h2>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setAiAnalysisModal({ open: false, claim: null })}
                >
                  Close
                </Button>
              </div>
              <AIClaimAnalysis
                claimId={aiAnalysisModal.claim.id}
                claimData={aiAnalysisModal.claim}
                onClose={() => setAiAnalysisModal({ open: false, claim: null })}
              />
            </Card>
          </div>
        )}
      </AnimatePresence>
      {/* AI Chat Assistant */}
      <AIChatAssistant userContext={{ role: "admin" }} />
    </PageContainer>
  );
};

const BackgroundReport = ({ report }) => {
  return (
    <div style={bgStyles.wrap}>
      <div style={bgStyles.analysedBy}>Analysed by Sambhav · {formatDate(report.generated_at)}</div>

      {report.flagged ? (
        <div style={bgStyles.flagBanner}>⚠️ Flagged for enhanced review</div>
      ) : (
        <div style={{ ...bgStyles.flagBanner, backgroundColor: "rgba(16,185,129,0.12)", color: "#059669" }}>
          ✓ Low-risk claim
        </div>
      )}

      {report.flags.length > 0 ? (
        <div style={bgStyles.section}>
          <p style={bgStyles.sectionLabel}>Signal flags</p>
          <ul style={bgStyles.list}>
            {report.flags.map((f, i) => (
              <li key={i} style={bgStyles.listItem}>
                {f}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div style={bgStyles.section}>
          <p style={bgStyles.sectionLabel}>Signal flags</p>
          <p style={bgStyles.plainText}>No elevated signals detected.</p>
        </div>
      )}

      <div style={bgStyles.section}>
        <p style={bgStyles.sectionLabel}>Recommendation</p>
        <p style={bgStyles.recommendation}>{report.recommendation}</p>
      </div>

      {report.monitoring ? (
        <div style={bgStyles.section}>
          <p style={bgStyles.sectionLabel}>
            In-app monitoring {report.monitoring.consent_enabled ? "· consent active" : "· no consent"}
          </p>
          {report.monitoring.consent_enabled ? (
            <div style={bgStyles.critGrid}>
              {report.monitoring.criteria.map((c) => (
                <div key={c.key} style={bgStyles.critItem}>
                  <span style={bgStyles.critLabel}>{c.label}</span>
                  <span style={{ ...bgStyles.critScore, color: getRiskColor(c.status) }}>{c.score}/100</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={bgStyles.plainText}>
              Monitoring consent not enabled for this holder; behavioural criteria unavailable.
            </p>
          )}
        </div>
      ) : null}

      {report.holder ? (
        <div style={bgStyles.section}>
          <p style={bgStyles.sectionLabel}>Holder</p>
          <p style={bgStyles.plainText}>
            {report.holder.name} ({report.holder.email}) · Risk {report.holder.risk_level?.toUpperCase()}
            {report.holder.dbs_score !== null ? ` · DBS ${report.holder.dbs_score}` : ""}
          </p>
        </div>
      ) : null}
    </div>
  );
};

const bgStyles = {
  wrap: { display: "flex", flexDirection: "column", gap: "14px" },
  analysedBy: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  flagBanner: {
    padding: "10px 14px",
    borderRadius: "10px",
    backgroundColor: "rgba(239,68,68,0.12)",
    color: "#dc2626",
    fontWeight: 700,
    fontSize: "13px",
  },
  section: { display: "flex", flexDirection: "column", gap: "6px" },
  sectionLabel: {
    margin: 0,
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--accent-primary)",
  },
  list: {
    margin: 0,
    paddingLeft: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  listItem: { fontSize: "13px", color: "var(--text-primary)" },
  recommendation: { margin: 0, fontSize: "13px", lineHeight: 1.5, color: "var(--text-primary)" },
  plainText: { margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 },
  critGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "8px",
  },
  critItem: {
    display: "flex",
    justifyContent: "space-between",
    gap: "8px",
    padding: "8px 10px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    fontSize: "12px",
  },
  critLabel: { color: "var(--text-secondary)" },
  critScore: { fontWeight: 700 },
};

const styles = {
  message: { color: "var(--text-secondary)" },
  error: { color: "#a12727", fontSize: "14px" },
  plain: { color: "var(--text-secondary)", fontSize: "13px" },
  list: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "14px",
  },
  card: { display: "flex", flexDirection: "column", gap: "12px", minHeight: "280px" },
  topRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
  },
  claimId: { margin: 0, color: "var(--text-primary)", fontSize: "15px", fontWeight: 700 },
  statusBadge: {
    textTransform: "capitalize",
    borderRadius: "999px",
    padding: "5px 10px",
    fontSize: "11px",
    fontWeight: 700,
    lineHeight: 1,
    whiteSpace: "nowrap",
  },
  middle: { display: "flex", flexDirection: "column", gap: "4px" },
  amount: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "1.8rem",
    fontWeight: 700,
    lineHeight: 1.1,
    fontFamily: '"Playfair Display", serif',
  },
  incident: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "14px",
    fontWeight: 600,
    textTransform: "capitalize",
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    padding: "10px 12px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
  },
  metaItem: { display: "flex", flexDirection: "column", gap: "2px" },
  metaLabel: {
    fontSize: "10px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "var(--text-secondary)",
  },
  metaValue: { fontSize: "13px", color: "var(--text-primary)", fontWeight: 500 },
  controls: { display: "flex", flexDirection: "column", gap: "8px" },
  noteLabel: {
    color: "var(--text-secondary)",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  noteInput: {
    minHeight: "70px",
    borderRadius: "10px",
    border: "1px solid var(--border)",
    padding: "10px",
    resize: "vertical",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
    fontFamily: "Inter, sans-serif",
    fontSize: "13px",
  },
  noteHint: { margin: 0, color: "var(--text-secondary)", fontSize: "11px" },
  actionRow: { display: "flex", flexWrap: "wrap", gap: "8px" },
  viewButton: { backgroundColor: "var(--surface)", color: "var(--text-primary)" },
  aiButton: { backgroundColor: "var(--accent-primary)", color: "#fff", border: "none" },
  bgCheckButton: { backgroundColor: "#1f4d3a", color: "#fff", border: "none" },
  bgCheckHint: {
    fontSize: "12px",
    color: "#b45309",
    backgroundColor: "rgba(241,196,15,0.12)",
    border: "1px solid rgba(241,196,15,0.35)",
    borderRadius: "8px",
    padding: "6px 10px",
    lineHeight: 1.4,
    maxWidth: "100%",
  },
  bgCheckDone: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    fontWeight: 600,
    color: "#059669",
    backgroundColor: "rgba(16,185,129,0.12)",
    border: "1px solid rgba(16,185,129,0.4)",
    borderRadius: "10px",
    padding: "9px 14px",
    whiteSpace: "nowrap",
  },
  bgCheckDoneIcon: {
    display: "inline-grid",
    placeItems: "center",
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    backgroundColor: "#059669",
    color: "#fff",
    fontSize: "11px",
    fontWeight: 700,
  },
  bgCheckDoneMeta: {
    color: "var(--text-secondary)",
    fontSize: "12px",
    fontWeight: 400,
  },
  bottom: {
    marginTop: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },
  meta: { margin: 0, color: "var(--text-secondary)", fontSize: "12px", lineHeight: 1.45 },
  detailPanel: {
    borderTop: "1px solid var(--border)",
    paddingTop: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    overflow: "hidden",
  },
  detailTitle: {
    margin: 0,
    fontSize: "15px",
    fontWeight: 700,
    color: "var(--text-primary)",
  },
  detailSubTitle: {
    margin: "0 0 8px",
    fontSize: "13px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "var(--accent-primary)",
  },
  description: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.5,
    color: "var(--text-primary)",
    padding: "10px 12px",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    border: "1px solid var(--border)",
  },
  bgCheckBlock: { display: "flex", flexDirection: "column", gap: "8px" },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(10, 24, 19, 0.46)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    zIndex: 120,
  },
  modalCard: {
    width: "min(760px, 100%)",
    maxHeight: "80vh",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  aiModalCard: {
    width: "min(700px, 100%)",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
  },
  modalTitle: { margin: 0, fontSize: "1.32rem", color: "var(--text-primary)" },
  timeline: { display: "flex", flexDirection: "column", gap: "10px" },
  timelineRow: {
    display: "grid",
    gridTemplateColumns: "20px 1fr",
    columnGap: "10px",
  },
  timelineRail: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  timelineDot: {
    width: "10px",
    height: "10px",
    borderRadius: "999px",
    backgroundColor: "var(--accent-primary)",
  },
  timelineLine: {
    width: "2px",
    flex: 1,
    minHeight: "22px",
    backgroundColor: "rgba(31, 77, 58, 0.22)",
    marginTop: "4px",
  },
  timelineCopy: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    paddingBottom: "6px",
  },
  timelineStatus: { margin: 0, color: "var(--text-primary)", fontSize: "14px", fontWeight: 600 },
  timelineMeta: { margin: 0, color: "var(--text-secondary)", fontSize: "12px", lineHeight: 1.45 },
};

export default AdminClaims;
