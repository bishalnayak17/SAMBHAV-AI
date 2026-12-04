import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Card from "../components/common/Card";
import PageContainer from "../components/layout/PageContainer";
import SectionHeader from "../components/common/SectionHeader";
import api from "../services/api";
import AIPolicyRecommendation from "../components/ai/AIPolicyRecommendation";
import AIClaimAnalysis from "../components/ai/AIClaimAnalysis";
import AIChatAssistant from "../components/ai/AIChatAssistant";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
};

const PolicyDetails = () => {
  const { policyId } = useParams();
  const numericPolicyId = useMemo(() => Number(policyId), [policyId]);

  const [policy, setPolicy] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [aiClaimModal, setAiClaimModal] = useState({ open: false, claim: null });

  useEffect(() => {
    let mounted = true;

    const fetchDetails = async () => {
      if (!Number.isInteger(numericPolicyId) || numericPolicyId <= 0) {
        setError("Invalid policy ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [policiesRes, claimsRes] = await Promise.all([
          api.get("/user/policies"),
          api.get("/user/claims"),
        ]);

        if (policiesRes?.data?.success === false) {
          throw new Error(policiesRes?.data?.message || "Failed to load policy.");
        }
        if (claimsRes?.data?.success === false) {
          throw new Error(claimsRes?.data?.message || "Failed to load claims.");
        }

        const policies = Array.isArray(policiesRes?.data?.data)
          ? policiesRes.data.data
          : [];
        const allClaims = Array.isArray(claimsRes?.data?.data)
          ? claimsRes.data.data
          : [];

        const currentPolicy = policies.find((item) => item.id === numericPolicyId) || null;
        const policyClaims = allClaims.filter((item) => item.policy_id === numericPolicyId);

        if (mounted) {
          setPolicy(currentPolicy);
          setClaims(policyClaims);
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to load policy details.";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchDetails();
    return () => {
      mounted = false;
    };
  }, [numericPolicyId]);

  if (loading) {
    return (
      <PageContainer>
        <SectionHeader title="Policy Details" subtitle="Loading certificate and claim history." />
        <p style={styles.message}>Loading policy details...</p>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <SectionHeader title="Policy Details" subtitle="There was an issue loading this policy." />
        <p style={styles.error}>{error}</p>
      </PageContainer>
    );
  }

  if (!policy) {
    return (
      <PageContainer>
        <SectionHeader title="Policy Details" subtitle="Requested policy does not exist." />
        <p style={styles.error}>Policy not found.</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeader
        title="Policy Details"
        subtitle="View certificate details, status, and related claims for this protection."
      />

      <div style={styles.grid}>
        <Card variant="elevated" padding="lg" style={styles.card}>
          <p style={styles.meta}>Policy ID: {policy.id}</p>
          <p style={styles.meta}>Plan: {policy.plan_name}</p>
          <p style={styles.meta}>Status: {policy.status}</p>
          <p style={styles.meta}>Start Date: {formatDate(policy.start_date)}</p>
          <p style={styles.meta}>End Date: {formatDate(policy.end_date)}</p>

          <div style={styles.actions}>
            <Link to={`/claims/new?policyId=${policy.id}`} style={styles.link}>
              Raise Claim
            </Link>
            <Link to={`/receipt/${policy.id}`} style={styles.link}>
              View Receipt
            </Link>
          </div>
        </Card>

        {/* AI Policy Recommendation */}
        <AIPolicyRecommendation onClose={() => {}} />
      </div>

      <div style={styles.claimsSection}>
        <h2 style={styles.claimsTitle}>Related Claims</h2>
        {claims.length === 0 ? (
          <p style={styles.empty}>No claims submitted for this policy yet.</p>
        ) : (
          <div style={styles.claimsList}>
            {claims.map((claim) => (
              <Card key={claim.id} variant="subtle" padding="md" style={styles.claimItem}>
                <div style={styles.claimHeader}>
                  <div>
                    <p style={styles.claimId}>Claim #{claim.id}</p>
                    <p style={styles.meta}>Incident: {claim.incident_type}</p>
                  </div>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor:
                      claim.status === "approved"
                        ? "rgba(16, 185, 129, 0.15)"
                        : claim.status === "rejected"
                        ? "rgba(239, 68, 68, 0.15)"
                        : claim.status === "under_review"
                        ? "rgba(245, 158, 11, 0.15)"
                        : "rgba(83, 91, 99, 0.15)",
                    color:
                      claim.status === "approved"
                        ? "#059669"
                        : claim.status === "rejected"
                        ? "#dc2626"
                        : claim.status === "under_review"
                        ? "#d97706"
                        : "#3f464c"
                  }}>
                    {claim.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <p style={styles.meta}>Amount: ₹{Number(claim.amount).toLocaleString()}</p>
                <p style={styles.meta}>Created: {formatDate(claim.created_at)}</p>
                <div style={styles.claimActions}>
                  <button
                    onClick={() => setAiClaimModal({ open: true, claim })}
                    style={styles.aiButton}
                  >
                    🤖 AI Analysis
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* AI Chat Assistant */}
      <AIChatAssistant userContext={{}} />

      {/* AI Claim Analysis Modal */}
      <AnimatePresence>
        {aiClaimModal.open && aiClaimModal.claim && (
          <div style={styles.modalOverlay} onClick={() => setAiClaimModal({ open: false, claim: null })}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>AI Claim Analysis</h3>
                <button onClick={() => setAiClaimModal({ open: false, claim: null })} style={styles.modalClose}>✕</button>
              </div>
              <AIClaimAnalysis
                claimId={aiClaimModal.claim.id}
                claimData={aiClaimModal.claim}
                onClose={() => setAiClaimModal({ open: false, claim: null })}
              />
            </div>
          </div>
        )}
      </AnimatePresence>
    </PageContainer>
  );
};

const styles = {
  message: {
    color: "var(--text-secondary)",
  },
  error: {
    color: "#a12727",
  },
  meta: {
    color: "var(--text-secondary)",
    fontSize: "14px",
    margin: 0,
  },
  actions: {
    marginTop: "14px",
    display: "flex",
    gap: "10px",
  },
  link: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    padding: "6px 10px",
    fontSize: "12px",
    backgroundColor: "var(--surface)",
    fontWeight: 600,
  },
  claimsSection: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  claimsTitle: {
    color: "var(--text-primary)",
    fontSize: "1.34rem",
  },
  empty: {
    color: "var(--text-secondary)",
  },
  claimsList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "12px",
  },
  claimItem: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  claimHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
  },
  claimId: {
    margin: "0 0 4px",
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  statusBadge: {
    padding: "3px 8px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    whiteSpace: "nowrap",
  },
  claimActions: {
    marginTop: "auto",
    paddingTop: "8px",
    borderTop: "1px solid var(--border)",
  },
  aiButton: {
    width: "100%",
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid var(--accent-primary)",
    backgroundColor: "transparent",
    color: "var(--accent-primary)",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 200,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    overflowY: "auto",
  },
  modalContent: {
    width: "min(600px, 100%)",
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "var(--surface)",
    borderRadius: "16px",
    border: "1px solid var(--border)",
    boxShadow: "0 24px 48px rgba(0, 0, 0, 0.2)",
  },
  modalHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    borderBottom: "1px solid var(--border)",
  },
  modalTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  modalClose: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface-alt)",
    color: "var(--text-secondary)",
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    fontSize: "18px",
    fontWeight: 600,
  },
};

export default PolicyDetails;
