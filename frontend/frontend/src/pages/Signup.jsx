import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import api from "../services/api";
import { PASSWORD_POLICY_RULES } from "../constants/passwordPolicy";
import { validatePassword } from "../utils/validatePassword";

const PRIVACY_TEXT = `
Sambhav Digital Safety Privacy Statement

We respect your privacy and are committed to protecting your personal data.
This statement explains what data we collect, why we collect it, and how we use it to keep you safe.

1. Information we collect
   • Name, email, phone, and password you provide during signup.
   • Your digital behaviour data (links clicked, sites visited, time spent on pages, claim activity, login patterns) — only if you give permission below.
   • Device and security-related data to protect your account from unauthorized access.

2. How we use your data
   • To create and manage your Sambhav account.
   • To calculate your digital safety score and recommend personalised protection plans.
   • To monitor background activity for fraud detection and early warnings.
   • To process claims and provide customer support.

3. Background monitoring permission
   By checking the box below, you give Sambhav permission to monitor your background digital activity (such as links clicked and sites visited) so our AI can analyse your vulnerability to scams and adjust your insurance price and claim coverage accordingly.
   You can revoke this permission at any time from your dashboard settings.

4. Data sharing
   We do not sell or rent your data to third parties. Your data is stored securely and used only for the purposes described above.

By proceeding, you agree to our Terms of Service and Privacy Policy.
`;

const TERMS_TEXT = `Sambhav Terms of Service

Effective date: December 2025

1. Acceptance of Terms
   By creating an account, you agree to these Terms of Service and our Privacy Statement.

2. Eligibility
   You must be at least 18 years of age to create an account.

3. Account Security
   You are responsible for maintaining the confidentiality of your password and for all activities under your account.

4. Monitoring & AI Pricing
   Sambhav may monitor your digital behaviour (with your consent) to assess your risk level and adjust your insurance premium and claim coverage. Higher risk behaviour may result in higher premiums and different claim terms.

5. Claims
   Claims are processed according to your selected plan. FIR-light claims apply to routine incidents; FIR-required claims apply to serious incidents such as account takeover.

6. Limitation of Liability
   Sambhav provides digital protection services but does not guarantee prevention of all fraud. Users should follow recommended security practices.

7. Termination
   We may suspend or terminate accounts that violate these Terms.

8. Changes to Terms
   We may update these Terms from time to time. Continued use of Sambhav constitutes acceptance of the updated Terms.

9. Governing Law
   These Terms are governed by the laws of India.

By checking "I agree to the Terms of Service", you accept all terms above.
`;

const Signup = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhar, setAadhar] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeMonitoring, setAgreeMonitoring] = useState(false);

  const passwordValidation = validatePassword(password);
  const isPasswordValid = passwordValidation.isValid;
  const isPasswordMatch = password === confirmPassword;
  const allConsentsGiven = agreeTerms && agreePrivacy && agreeMonitoring;

  const canSubmit =
    !loading &&
    Boolean(name.trim() && email.trim() && phone.trim() && aadhar.trim() && password.trim() && confirmPassword.trim()) &&
    isPasswordValid &&
    isPasswordMatch &&
    allConsentsGiven;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !phone.trim() || !aadhar.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Name, email, phone, Aadhar, password, and confirm password are all required.");
      return;
    }

    if (phone.trim().length < 10 || !/^\d+$/.test(phone.trim())) {
      setError("Please enter a valid mobile number.");
      return;
    }

    const aadharTrimmed = aadhar.trim();
    if (aadharTrimmed.length !== 12 || !/^\d+$/.test(aadharTrimmed)) {
      setError("Please enter a valid 12-digit Aadhar number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }
    if (!isPasswordValid) {
      setError("Password does not meet required security rules.");
      return;
    }
    if (!allConsentsGiven) {
      setError("Please agree to all terms and permissions to continue.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/signup", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        phone_aadhar: aadharTrimmed,
        password,
        agree_terms: agreeTerms,
        agree_privacy: agreePrivacy,
        agree_monitoring: agreeMonitoring,
      });

      if (response?.data?.success === false) {
        throw new Error(response?.data?.message || "Signup failed.");
      }

      navigate("/login", {
        replace: true,
        state: { signupSuccess: true },
      });
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Could not create account. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <section style={styles.brandPanel}>
        <div style={styles.brandOverlay} />
        <div style={styles.brandContent}>
          <p style={styles.eyebrow}>SAMBHAV DIGITAL SAFETY</p>
          <h1 style={styles.brandTitle}>Build Your Secure Access Layer.</h1>
          <p style={styles.brandText}>
            Create your Sambhav account to activate prevention-first digital protection and unified
            cyber support.
          </p>
          <p style={styles.brandFootnote}>Institution-grade trust for everyday digital life.</p>
        </div>
      </section>

      <section style={styles.formPanel}>
        <Card variant="elevated" padding="lg" style={styles.formCard}>
          <h2 style={styles.formTitle}>Create Your Sambhav Account</h2>
          <p style={styles.formSubtitle}>
            Start with secure credentials. You can complete everything else inside your dashboard.
          </p>

          <form style={styles.form} onSubmit={handleSubmit}>
            <label style={styles.label} htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={styles.input}
              autoComplete="name"
              disabled={loading}
              placeholder="Your full name"
            />

            <label style={styles.label} htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              autoComplete="email"
              disabled={loading}
              placeholder="you@example.com"
            />

            <label style={styles.label} htmlFor="phone">
              Mobile Number *
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={styles.input}
              autoComplete="tel"
              disabled={loading}
              placeholder="+91 XXXXX XXXXX"
              maxLength="15"
            />

            <label style={styles.label} htmlFor="aadhar">
              Aadhar Number *
            </label>
            <input
              id="aadhar"
              type="text"
              value={aadhar}
              onChange={(e) => setAadhar(e.target.value)}
              style={styles.input}
              autoComplete="off"
              disabled={loading}
              placeholder="123456789012"
              maxLength="12"
            />

            <label style={styles.label} htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
              disabled={loading}
              placeholder="Create a strong password"
            />
            <ul style={styles.passwordChecklist}>
              {PASSWORD_POLICY_RULES.map((rule) => {
                const passed = passwordValidation.checks[rule.key];
                return (
                  <li
                    key={rule.key}
                    style={{
                      ...styles.passwordRule,
                      color: passed ? "var(--accent-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <span aria-hidden="true" style={styles.ruleIcon}>
                      {passed ? "✓" : "•"}
                    </span>
                    {rule.label}
                  </li>
                );
              })}
            </ul>

            <label style={styles.label} htmlFor="confirm-password">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
              disabled={loading}
              placeholder="Re-enter your password"
            />
            {confirmPassword && !isPasswordMatch ? (
              <p style={styles.inlineError}>Passwords do not match.</p>
            ) : null}

            {/* Privacy & Consent Section */}
            <div style={styles.consentCard}>
              <h3 style={styles.consentTitle}>Privacy Statement & Permissions</h3>
              <p style={styles.consentSubtitle}>
                Please review and accept the following before creating your account.
              </p>

              <div style={styles.consentCheckbox}>
                <input
                  type="checkbox"
                  id="agree-terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  disabled={loading}
                />
                <label style={styles.consentLabel} htmlFor="agree-terms">
                  I agree to the <span style={styles.consentLink}>Terms of Service</span>
                </label>
              </div>

              <div style={styles.consentCheckbox}>
                <input
                  type="checkbox"
                  id="agree-privacy"
                  checked={agreePrivacy}
                  onChange={(e) => setAgreePrivacy(e.target.checked)}
                  disabled={loading}
                />
                <label style={styles.consentLabel} htmlFor="agree-privacy">
                  I agree to the <span style={styles.consentLink}>Privacy Statement</span>
                </label>
              </div>

              <div style={styles.consentCheckbox}>
                <input
                  type="checkbox"
                  id="agree-monitoring"
                  checked={agreeMonitoring}
                  onChange={(e) => setAgreeMonitoring(e.target.checked)}
                  disabled={loading}
                />
                <label style={styles.consentLabel} htmlFor="agree-monitoring">
                  I give permission for <strong>background digital behaviour monitoring</strong> so Sambhav AI can analyse my vulnerability to scams and personalize my insurance price and claim coverage. I understand I can revoke this anytime in dashboard settings.
                </label>
              </div>

              <div style={styles.consentTextBlock}>
                <details style={styles.consentDetails}>
                  <summary style={styles.consentSummary}>View full Privacy Statement & Terms of Service</summary>
                  <div style={styles.consentBody}>
                    <h4 style={styles.consentH4}>Privacy Statement</h4>
                    <pre style={styles.consentPre}>{PRIVACY_TEXT}</pre>
                    <h4 style={styles.consentH4}>Terms of Service</h4>
                    <pre style={styles.consentPre}>{TERMS_TEXT}</pre>
                  </div>
                </details>
              </div>
            </div>

            {error ? <p style={styles.error}>{error}</p> : null}

            <Button
              type="submit"
              fullWidth
              loading={loading}
              disabled={!canSubmit}
              style={styles.submitButton}
            >
              Create Account
            </Button>
          </form>

          <p style={styles.altText}>
            Already have an account?{" "}
            <Link to="/login" style={styles.altLink}>
              Sign in
            </Link>
          </p>
        </Card>
      </section>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "calc(100vh - 96px)",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    borderRadius: "14px",
    overflow: "hidden",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    boxShadow: "var(--shadow-soft)",
  },
  brandPanel: {
    position: "relative",
    minHeight: "440px",
    padding: "48px clamp(24px, 5vw, 56px)",
    display: "flex",
    alignItems: "center",
    background:
      "radial-gradient(120% 130% at 0% 0%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 48%, rgba(0,0,0,0) 100%), linear-gradient(145deg, #1f4d3a 0%, #173a2d 55%, #10271f 100%)",
  },
  brandOverlay: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "linear-gradient(130deg, rgba(255,255,255,0.07), rgba(255,255,255,0) 40%), radial-gradient(circle at 80% 20%, rgba(196,138,58,0.22), rgba(196,138,58,0) 40%)",
    pointerEvents: "none",
  },
  brandContent: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    maxWidth: "460px",
  },
  eyebrow: {
    color: "rgba(255,255,255,0.78)",
    letterSpacing: "0.12em",
    fontSize: "12px",
    fontWeight: 600,
  },
  brandTitle: {
    color: "#ffffff",
    fontSize: "clamp(2rem, 3.2vw, 3rem)",
    lineHeight: 1.14,
  },
  brandText: {
    color: "rgba(255,255,255,0.86)",
    fontSize: "16px",
    lineHeight: 1.6,
  },
  brandFootnote: {
    color: "rgba(255,255,255,0.72)",
    fontSize: "14px",
    marginTop: "6px",
  },
  formPanel: {
    display: "grid",
    placeItems: "center",
    padding: "clamp(22px, 4vw, 40px)",
    backgroundColor: "var(--bg)",
  },
  formCard: {
    width: "100%",
    maxWidth: "640px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  formTitle: {
    fontSize: "30px",
  },
  formSubtitle: {
    marginBottom: "4px",
    fontSize: "14px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "4px",
  },
  label: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    fontWeight: 500,
  },
  input: {
    minHeight: "48px",
    padding: "0 14px",
    borderRadius: "10px",
    border: "1px solid var(--border)",
    outline: "none",
    fontSize: "14px",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
  },
  passwordChecklist: {
    margin: "2px 0 4px",
    paddingLeft: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  passwordRule: {
    margin: 0,
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  ruleIcon: {
    width: "14px",
    display: "inline-block",
    textAlign: "center",
    fontWeight: 700,
  },
  inlineError: {
    color: "#a12727",
    fontSize: "12px",
    margin: "0 0 2px",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
    marginTop: "2px",
  },
  submitButton: {
    marginTop: "10px",
    minHeight: "48px",
    backgroundColor: "rgba(210, 170, 120, 0.3)",
    color: "#8b5a2b",
    border: "1px solid rgba(210, 170, 120, 0.5)",
  },
  altText: {
    marginTop: "2px",
    fontSize: "14px",
    color: "var(--text-secondary)",
  },
  altLink: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 600,
  },
  // Consent card styles
  consentCard: {
    marginTop: "16px",
    padding: "16px",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
  },
  consentTitle: {
    margin: "0 0 8px",
    fontSize: "16px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  consentSubtitle: {
    margin: "0 0 14px",
    fontSize: "13px",
    color: "var(--text-secondary)",
  },
  consentCheckbox: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    marginBottom: "10px",
  },
  consentLabel: {
    fontSize: "13px",
    color: "var(--text-primary)",
    lineHeight: 1.5,
    cursor: "pointer",
    userSelect: "none",
  },
  consentLink: {
    color: "var(--accent-primary)",
    textDecoration: "underline",
    cursor: "pointer",
  },
  consentTextBlock: {
    marginTop: "14px",
  },
  consentDetails: {
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  consentSummary: {
    fontWeight: 600,
    cursor: "pointer",
    marginBottom: "10px",
    color: "var(--accent-primary)",
  },
  consentBody: {
    padding: "12px",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    maxHeight: "400px",
    overflowY: "auto",
  },
  consentH4: {
    margin: "12px 0 6px",
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  consentPre: {
    margin: 0,
    fontSize: "11px",
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
    color: "var(--text-secondary)",
  },
};

export default Signup;