import { useState } from "react";
import { Link } from "react-router-dom";
import sambhavMark from "../../assets/branding/sambhav-mark.svg";

const USEFUL_LINKS = [
  { label: "Home", to: "/" },
  { label: "The System", to: "/the-system" },
  { label: "Why Sambhav", to: "/why-sambhav" },
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
  { label: "Contact", to: "/contact" },
];

const SUPPORT_CONTACTS = [
  { label: "support@sambhav-demo.in", href: "mailto:support@sambhav-demo.in" },
  { label: "+91 9078970822", href: "tel:+919078970822" },
  { label: "+91 8596903789", href: "tel:+918596903789" },
];

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "X", href: "https://x.com/" },
  { label: "Instagram", href: "https://www.instagram.com/" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Footer = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("success");
    setMessage("Subscribed successfully (demo mode).");
    setEmail("");
  };

  return (
    <footer style={styles.footer}>
      <div style={styles.inner}>
        <section style={styles.column}>
          <div style={styles.brandHeading}>
            <img src={sambhavMark} alt="" aria-hidden="true" style={styles.brandMark} />
            <h4 style={styles.heading}>Sambhav</h4>
          </div>
          <p style={styles.text}>Prevention-first Digital Protection</p>
          <p style={styles.text}>
            Structured digital safety for individuals navigating modern fraud risks with clarity
            and confidence.
          </p>
        </section>

        <nav style={styles.column} aria-label="Useful links">
          <h4 style={styles.heading}>Useful Links</h4>
          <ul style={styles.list}>
            {USEFUL_LINKS.map((item) => (
              <li key={item.to} style={styles.listItem}>
                <Link to={item.to} style={styles.link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section style={styles.column} aria-label="Support and social">
          <h4 style={styles.heading}>Need Help?</h4>
          <ul style={styles.list}>
            {SUPPORT_CONTACTS.map((item) => (
              <li key={item.href} style={styles.listItem}>
                <a href={item.href} style={styles.link}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <h4 style={styles.headingMinor}>Follow</h4>
          <ul style={styles.list}>
            {SOCIAL_LINKS.map((item) => (
              <li key={item.href} style={styles.listItem}>
                <a href={item.href} target="_blank" rel="noreferrer noopener" style={styles.link}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section style={styles.column}>
          <h4 style={styles.heading}>Newsletter</h4>
          <p style={styles.text}>
            Subscribe for release notes, platform updates, and digital safety tips.
          </p>
          <form onSubmit={handleSubmit} style={styles.form} noValidate>
            <label htmlFor="footer-newsletter" style={styles.srOnly}>
              Email address
            </label>
            <input
              id="footer-newsletter"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (status !== "idle") {
                  setStatus("idle");
                  setMessage("");
                }
              }}
              placeholder="Enter your email"
              aria-label="Newsletter email"
              style={styles.input}
            />
            <button type="submit" style={styles.button}>
              Subscribe
            </button>
          </form>
          {message ? (
            <p
              style={status === "error" ? styles.messageError : styles.messageSuccess}
              role="status"
              aria-live="polite"
            >
              {message}
            </p>
          ) : null}
        </section>
      </div>

      <div style={styles.metaBar}>
        <div style={styles.metaInner}>
          <p style={styles.metaText}>© 2026 Sambhav Academic Prototype</p>
          <p style={styles.metaText}>Built with React, Node.js, Express & SQLite</p>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    marginTop: "32px",
    borderTop: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
    width: "100%",
  },
  inner: {
    width: "100%",
    maxWidth: "1240px",
    margin: "0 auto",
    padding: "28px 20px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "22px",
    alignItems: "start",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  heading: {
    fontSize: "1rem",
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
  },
  brandHeading: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
  },
  brandMark: {
    width: "20px",
    height: "20px",
    borderRadius: "6px",
    display: "block",
  },
  headingMinor: {
    marginTop: "8px",
    fontSize: "0.92rem",
    color: "var(--text-primary)",
    fontFamily: '"Playfair Display", serif',
  },
  text: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "0.9rem",
    lineHeight: 1.55,
  },
  list: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  listItem: {
    margin: 0,
    padding: 0,
  },
  link: {
    color: "var(--text-primary)",
    textDecoration: "none",
    fontWeight: 500,
    fontSize: "0.9rem",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "2px",
  },
  input: {
    minHeight: "44px",
    padding: "0 12px",
    borderRadius: "10px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface-alt)",
    color: "var(--text-primary)",
    outline: "none",
    fontSize: "0.9rem",
  },
  button: {
    minHeight: "42px",
    borderRadius: "10px",
    border: "1px solid var(--accent-primary)",
    backgroundColor: "var(--accent-primary)",
    color: "var(--surface)",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  messageSuccess: {
    margin: 0,
    fontSize: "0.84rem",
    color: "var(--text-primary)",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    padding: "8px 10px",
  },
  messageError: {
    margin: 0,
    fontSize: "0.84rem",
    color: "var(--text-primary)",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    padding: "8px 10px",
  },
  metaBar: {
    borderTop: "1px solid var(--border)",
    backgroundColor: "var(--surface-alt)",
  },
  metaInner: {
    width: "100%",
    maxWidth: "1240px",
    margin: "0 auto",
    padding: "14px 20px",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "8px 16px",
    alignItems: "center",
  },
  metaText: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "0.82rem",
  },
  srOnly: {
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: 0,
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    border: 0,
    whiteSpace: "nowrap",
  },
};

export default Footer;
