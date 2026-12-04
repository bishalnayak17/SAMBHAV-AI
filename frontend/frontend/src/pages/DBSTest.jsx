import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import PageContainer from "../components/layout/PageContainer";
import SectionHeader from "../components/common/SectionHeader";
import api from "../services/api";

const QUESTIONS = [
  {
    id: 1,
    text: "Do you regularly verify UPI recipient names before sending money?",
    options: [
      { label: "Always", score: 10 },
      { label: "Sometimes", score: 6 },
      { label: "Rarely", score: 3 },
      { label: "Never", score: 0 },
    ],
  },
  {
    id: 2,
    text: "Do you use two-factor authentication for banking apps?",
    options: [
      { label: "Enabled everywhere", score: 10 },
      { label: "Enabled in some apps", score: 6 },
      { label: "Not sure", score: 3 },
      { label: "No", score: 0 },
    ],
  },
  {
    id: 3,
    text: "How often do you update your passwords?",
    options: [
      { label: "Every 3-6 months", score: 10 },
      { label: "Yearly", score: 6 },
      { label: "Rarely", score: 3 },
      { label: "Never", score: 0 },
    ],
  },
  {
    id: 4,
    text: "Do you click links in unknown SMS or emails?",
    options: [
      { label: "Never", score: 10 },
      { label: "Only if trusted source", score: 6 },
      { label: "Sometimes", score: 3 },
      { label: "Often", score: 0 },
    ],
  },
  {
    id: 5,
    text: "Do you check app permissions before installing?",
    options: [
      { label: "Always", score: 10 },
      { label: "Sometimes", score: 6 },
      { label: "Rarely", score: 3 },
      { label: "Never", score: 0 },
    ],
  },
  {
    id: 6,
    text: "Do you use public WiFi for financial transactions?",
    options: [
      { label: "Never", score: 10 },
      { label: "Only with VPN", score: 6 },
      { label: "Sometimes", score: 3 },
      { label: "Frequently", score: 0 },
    ],
  },
  {
    id: 7,
    text: "Do you verify suspicious calls claiming to be bank officials?",
    options: [
      { label: "Always verify independently", score: 10 },
      { label: "Sometimes verify", score: 6 },
      { label: "Rarely verify", score: 3 },
      { label: "Never verify", score: 0 },
    ],
  },
  {
    id: 8,
    text: "Do you regularly review your bank statements?",
    options: [
      { label: "Monthly", score: 10 },
      { label: "Quarterly", score: 6 },
      { label: "Rarely", score: 3 },
      { label: "Never", score: 0 },
    ],
  },
  {
    id: 9,
    text: "Do you use biometric lock on your device?",
    options: [
      { label: "Yes, always", score: 10 },
      { label: "Sometimes", score: 6 },
      { label: "Not sure", score: 3 },
      { label: "No", score: 0 },
    ],
  },
  {
    id: 10,
    text: "Would you report a fraud immediately?",
    options: [
      { label: "Immediately", score: 10 },
      { label: "Within a day", score: 6 },
      { label: "After thinking", score: 3 },
      { label: "Not sure", score: 0 },
    ],
  },
];

const DBSTest = () => {
  const navigate = useNavigate();
  const [latest, setLatest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [cooldownEndsAt, setCooldownEndsAt] = useState(null);
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [hoursRemaining, setHoursRemaining] = useState(0);
  const [minutesRemaining, setMinutesRemaining] = useState(0);

  const answeredCount = useMemo(
    () => QUESTIONS.filter((item) => answers[item.id] !== undefined).length,
    [answers],
  );
  const allAnswered = answeredCount === QUESTIONS.length;

  useEffect(() => {
    let mounted = true;

    const fetchLatest = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/dbs/latest");

        if (res?.data?.success === false) {
          throw new Error(res?.data?.message || "Failed to load latest DBS.");
        }

        if (mounted) setLatest(res?.data?.data || res?.data || null);
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to load latest DBS.";
        if (mounted) setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchLatest();
    return () => {
      mounted = false;
    };
  }, []);

  // Parse error message to extract cooldown period and set up countdown timer
  useEffect(() => {
    if (!error) return;

    const alreadyTakenMatch = error.match(/Please wait (\d+) more day\(s\) before retaking/);
    if (alreadyTakenMatch) {
      const days = parseInt(alreadyTakenMatch[1], 10);
      // Calculate the end time (now + days)
      const now = new Date();
      const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      setCooldownEndsAt(endDate);

      // Set up interval to update countdown
      const interval = setInterval(() => {
        if (!mounted) {
          clearInterval(interval);
          return;
        }
        const now = new Date();
        const diffMs = endDate - now;
        if (diffMs <= 0) {
          clearInterval(interval);
          setCooldownEndsAt(null);
          return;
        }
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        // Update state with remaining time
        // We use a ref to avoid re-rendering unnecessarily, but set state for the display
        setDaysRemaining(diffDays);
        setHoursRemaining(diffHours);
        setMinutesRemaining(diffMinutes);
      }, 60000); // Update every minute

      return () => {
        mounted = false;
        clearInterval(interval);
      };
    }
  }, [error]);

  const setAnswer = (questionId, score) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: Number(score),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setError("");
    setSuccess("");

    if (!allAnswered) {
      setError("Please answer all 10 questions before submitting.");
      return;
    }

    const selectedAnswers = QUESTIONS.map((item) => ({
      score: Number(answers[item.id]),
    }));

    const totalScore = selectedAnswers.reduce((sum, ans) => sum + ans.score, 0);

    try {
      setSubmitting(true);

      const res = await api.post("/dbs/submit", {
        answers: selectedAnswers.map((a) => ({ score: a.score })),
      });

      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Failed to submit DBS test.");
      }

      const returnedScore = Number(res?.data?.score);
      const finalScore = Number.isFinite(returnedScore) ? returnedScore : totalScore;
      setSuccess(`DBS submitted successfully. Score: ${finalScore}`);

      // Show AI behavioral analysis if present
      if (res?.data?.ai_analysis) {
        setAiResult(res.data.ai_analysis);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      setTimeout(() => navigate("/dbs"), 1500);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to submit DBS test.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageContainer maxWidth="980px">
        <SectionHeader title="DBS Test" subtitle="Loading your latest score and assessment form." />
        <p style={styles.message}>Loading DBS test...</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="980px">
      <SectionHeader
        title="DBS Test"
        subtitle="Behavioral Digital Score helps assess your current digital safety habits."
      />

      {/* Show cooldown card at top when submission is blocked (30-day rule or no active policy) */}
      {error && (
        <Card variant="elevated" padding="lg" style={{ width: "90%", margin: "20px auto" }}>
          <h3 style={styles.resultTitle}>Unable to Submit</h3>
          <p style={styles.resultText}>{error}</p>
          {false && (
            <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--text-secondary)" }}>
              Purchase an insurance plan to take the DBS test and get personalized insights.
            </p>
          )}
          {false && (
            <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--text-secondary)" }}>
              Please answer all 10 questions before submitting.
            </p>
          )}
          {false && (
            <div style={{ marginTop: "12px" }}>
              <p style={{ margin: "0 0 8px 0", color: "var(--text-secondary)", fontSize: "14px" }}>
                You have already taken the DBS test. Please wait until the cooldown period ends:
              </p>
              <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                <span id="cooldown-days" style={{ minWidth: "24px", fontWeight: 600, color: "var(--accent-primary)" }}>{daysRemaining}</span>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>days</span>
                <span id="cooldown-hours" style={{ minWidth: "24px", fontWeight: 600, color: "var(--accent-primary)" }}>{hoursRemaining}</span>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>hours</span>
                <span id="cooldown-minutes" style={{ minWidth: "24px", fontWeight: 600, color: "var(--accent-primary)" }}>{minutesRemaining}</span>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>minutes</span>
              </div>
              <p style={{ marginTop: "8px", fontSize: "12px", color: "var(--text-secondary)" }}>
                After this, the DBS test will be available for submission.
              </p>
            </div>
          )}
        </Card>
      )}

      <Card variant="subtle" padding="md" style={styles.introCard}>
        <p style={styles.introTitle}>How DBS scoring works</p>
        <p style={styles.introText}>
          Answer all 10 questions. Higher scores indicate stronger behavioral safety habits.
        </p>
        <p style={styles.introText}>80-100 Strong | 60-79 Stable | Below 60 At Risk</p>
      </Card>

      {latest ? (
        <Card variant="subtle" padding="md">
          <p style={styles.latest}>
            Latest Score: {latest.score} {latest.status ? `(${latest.status})` : ""}
            {latest.ai_analysis && (
              <div style={styles.aiPreview}>
                <strong>AI Analysis:</strong> {latest.ai_analysis.summary}
              </div>
            )}
          </p>
        </Card>
      ) : null}


      {aiResult && (
        <Card variant="elevated" padding="lg" style={styles.aiResultCard}>
          <h3 style={styles.aiResultTitle}>AI Behavioral Analysis</h3>
          <p style={styles.aiResultSummary}>{aiResult.summary}</p>
          {aiResult.strengths && aiResult.strengths.length > 0 && (
            <>
              <p style={styles.aiSectionTitle}>Strengths</p>
              <ul style={styles.aiList}>
                {aiResult.strengths.map((s, i) => (
                  <li key={i} style={styles.aiItem}>{s}</li>
                ))}
              </ul>
            </>
          )}
          {aiResult.weaknesses && aiResult.weaknesses.length > 0 && (
            <>
              <p style={styles.aiSectionTitle}>Areas to Improve</p>
              <ul style={styles.aiList}>
                {aiResult.weaknesses.map((w, i) => (
                  <li key={i} style={styles.aiItem}>{w}</li>
                ))}
              </ul>
            </>
          )}
          {aiResult.recommendations && aiResult.recommendations.length > 0 && (
            <>
              <p style={styles.aiSectionTitle}>AI Recommendations</p>
              <ul style={styles.aiList}>
                {aiResult.recommendations.map((r, i) => (
                  <li key={i} style={styles.aiItem}>{r}</li>
                ))}
              </ul>
            </>
          )}
          <p style={styles.aiSource}>
            Source: {aiResult.source === "groq" ? "🧠 Groq AI" : "⚡ Local fallback"} • Confidence: {Math.round((aiResult.confidence || 0) * 100)}%
          </p>
        </Card>
      )}

      {!success && (
        <Card variant="elevated" padding="lg">
          <form id="dbs-submit-form" style={styles.form} onSubmit={handleSubmit}>
          <p style={styles.progress}>
            Question Progress: {answeredCount} of {QUESTIONS.length}
          </p>

          {QUESTIONS.map((item) => (
            <Card key={item.id} variant="subtle" padding="md" style={styles.questionBlock}>
              <p style={styles.question}>
                {item.id}. {item.text}
              </p>
              <div style={styles.options}>
                {item.options.map((option) => (
                  <label key={option.label} style={styles.option}>
                    <input
                      type="radio"
                      name={`question-${item.id}`}
                      value={option.score}
                      checked={answers[item.id] === option.score}
                      onChange={(e) => setAnswer(item.id, e.target.value)}
                      disabled={submitting}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </Card>
          ))}
        </form>
        </Card>
      )}

      {success && (
        <Card variant="elevated" padding="lg" style={styles.resultCard}>
          <h3 style={styles.resultTitle}>DBS Test Result</h3>
          <p style={styles.resultText}>{success}</p>
          <div style={styles.resultActions}>
            <Link to="/dbs" style={styles.link}>View DBS Score</Link>
            <Link to="/plans" style={styles.selectPlanLink}>Select Your Plan</Link>
          </div>
        </Card>
      )}

{/* Submit DBS button — styled to match web theme, visible once all questions are answered */}
      {allAnswered && !submitting && (
      <div style={styles.submitRow}>
        <Button
          type="button"
          fullWidth
          variant="amberSolid"
          onClick={handleSubmit}
          disabled={!allAnswered || submitting}
        >
          Submit DBS
        </Button>
      </div>
      )}

      {submitting && (
      <div style={styles.submitRow}>
        <Button
          type="button"
          disabled
          variant="secondary"
        >
          Submitting...
        </Button>
      </div>
      )}

      {/* Test unavailable card — pops up when user cannot take the DBS test */}
      {!allAnswered && (
      <Card
        variant="elevated"
        padding="lg"
        style={{
          width: "92%",
          maxWidth: "400px",
          margin: "20px auto",
          border: "1px solid rgba(161, 39, 39, 0.2)",
          background: "rgba(161, 39, 39, 0.05)",
        }}
      >
        <div style={{ padding: "24px" }}>
          {error ? (
            <>
              <h3 style={{ margin: "0 0 16px 0", color: "#a12727", fontSize: "16px" }}>Unable to Submit</h3>
              <p style={{ margin: "0 0 12px 0", color: "#6b2121", fontSize: "14px" }}>{error}</p>
              {false && (
                <div style={{ marginTop: "8px" }}>
                  <p style={{ margin: "0 0 4px 0", color: "var(--text-secondary)", fontSize: "13px" }}>
                    Cooldown ends:
                  </p>
                  <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                    <span style={{ minWidth: "24px", fontWeight: 600, color: "var(--accent-primary)" }}>{daysRemaining}</span>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>days</span>
                    <span style={{ minWidth: "24px", fontWeight: 600, color: "var(--accent-primary)" }}>{hoursRemaining}</span>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>hours</span>
                    <span style={{ minWidth: "24px", fontWeight: 600, color: "var(--accent-primary)" }}>{minutesRemaining}</span>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>minutes</span>
                  </div>
                  <p style={{ marginTop: "4px", fontSize: "11px", color: "var(--text-secondary)" }}>
                    After this, the DBS test will be available for submission.
                  </p>
                </div>
              )}
            </>
          ) : null}

          {!allAnswered && (
            <p style={{ margin: "0 0 12px 0", color: "#6b2121", fontSize: "14px" }}>
              Please answer all 10 questions before submitting.
            </p>
          )}

          {false && (
            <p style={{ margin: "0 0 12px 0", color: "#6b2121", fontSize: "14px" }}>
              You need an active insurance policy to take the DBS test. Please purchase a plan first.
            </p>
          )}

          {allAnswered && (
            <p style={{ margin: "0 0 12px 0", color: "#6b2121", fontSize: "14px" }}>
              Test is available. Click Submit DBS above to begin.
            </p>
          )}

          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <Button
              variant="text"
              style={{
                margin: "8px 0",
                background: "transparent",
                border: "none",
                color: "var(--accent-primary)",
                fontWeight: 600,
                padding: "8px 16px",
              }}
            >
              Return to Test
            </Button>
          </div>
        </div>
      </Card>
      )}

    </PageContainer>
  );
};

const styles = {
  message: {
    color: "var(--text-secondary)",
  },
  introCard: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  introTitle: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "14px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  introText: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.45,
  },
  latest: {
    color: "var(--text-secondary)",
    fontSize: "14px",
    margin: 0,
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
  },
  success: {
    color: "#2f6e3f",
    fontSize: "14px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  progress: {
    margin: 0,
    color: "var(--accent-primary)",
    fontSize: "13px",
    fontWeight: 700,
  },
  questionBlock: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  question: {
    color: "var(--text-primary)",
    fontWeight: 600,
    margin: 0,
    lineHeight: 1.45,
  },
  options: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  option: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "var(--text-secondary)",
    fontSize: "14px",
  },
  submitRow: {
    marginTop: "4px",
    display: "flex",
    justifyContent: "center",
  },
  aiPreview: {
    marginTop: "8px",
    padding: "8px 12px",
    borderRadius: "8px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  aiResultCard: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    borderLeft: "4px solid var(--accent-primary)",
  },
  aiResultTitle: {
    margin: 0,
    fontSize: "1.05rem",
    color: "var(--accent-primary)",
  },
  aiResultSummary: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.55,
    color: "var(--text-primary)",
  },
  aiSectionTitle: {
    margin: "8px 0 0",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "var(--accent-primary)",
  },
  aiList: {
    margin: 0,
    paddingLeft: "18px",
    color: "var(--text-secondary)",
    fontSize: "13px",
    lineHeight: 1.6,
  },
  aiItem: {
    marginBottom: "4px",
  },
  aiSource: {
    margin: "8px 0 0",
    fontSize: "11px",
    fontStyle: "italic",
    color: "var(--text-secondary)",
  },
  resultCard: {
    backgroundColor: "var(--surface)",
    borderLeft: "4px solid var(--accent-primary)",
  },
  resultActions: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
    marginTop: "16px",
    justifyContent: "center",
  },
  selectPlanLink: {
    color: "#fff",
    backgroundColor: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "14px",
    padding: "8px 16px",
    borderRadius: "8px",
    display: "inline-block",
  },
};

export default DBSTest;