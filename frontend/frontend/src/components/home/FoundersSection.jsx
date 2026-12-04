/**
 * @typedef {Object} FounderCardData
 * @property {string} id
 * @property {string} name
 * @property {string} role
 * @property {string} missionLine
 * @property {string=} linkedinUrl
 */

/** @type {FounderCardData[]} */
const FOUNDERS = [
  {
    id: "founder-one",
    name: "Founder One",
    role: "Product Systems",
    missionLine:
      "Designing prevention-first protection experiences that remain clear under pressure.",
    linkedinUrl: "https://www.linkedin.com/",
  },
  {
    id: "founder-two",
    name: "Founder Two",
    role: "Platform Engineering",
    missionLine:
      "Building reliable digital protection workflows with operational discipline and traceability.",
    linkedinUrl: "https://www.linkedin.com/",
  },
  {
    id: "founder-three",
    name: "Founder Three",
    role: "Risk Operations",
    missionLine:
      "Aligning user trust, claim integrity, and risk response with practical governance.",
    linkedinUrl: "https://www.linkedin.com/",
  },
];

const getInitials = (name) =>
  String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

const FoundersSection = () => {
  return (
    <section style={styles.section} aria-labelledby="founders-title">
      <div style={styles.inner}>
        <p style={styles.eyebrow}>
          FOUNDERS
        </p>

        <h2 id="founders-title" style={styles.title}>
          Leadership committed to building calm, accountable digital protection.
        </h2>

        <div style={styles.grid}>
          {FOUNDERS.map((founder) => (
            <article key={founder.id} style={styles.card}>
              <div style={styles.avatar} aria-hidden="true">
                {getInitials(founder.name)}
              </div>

              <h3 style={styles.cardTitle}>{founder.name}</h3>
              <p style={styles.role}>{founder.role}</p>
              <p style={styles.mission}>{founder.missionLine}</p>

              {founder.linkedinUrl ? (
                <a
                  href={founder.linkedinUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  style={styles.link}
                >
                  View LinkedIn Profile
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

const styles = {
  section: {
    padding: "clamp(56px, 8vw, 80px) 20px",
    backgroundColor: "var(--surface-alt)",
  },
  inner: {
    width: "100%",
    maxWidth: "1120px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  eyebrow: {
    color: "var(--accent-primary)",
    fontSize: "0.82rem",
    letterSpacing: "0.12em",
    fontWeight: 700,
  },
  title: {
    maxWidth: "760px",
    fontSize: "clamp(1.6rem, 2.8vw, 2.5rem)",
    letterSpacing: "-0.01em",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "14px",
    marginTop: "4px",
  },
  card: {
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    boxShadow: "var(--shadow-soft)",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "999px",
    backgroundColor: "var(--accent-primary)",
    color: "var(--surface)",
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
    fontSize: "0.85rem",
    letterSpacing: "0.04em",
  },
  cardTitle: {
    fontSize: "1.06rem",
    color: "var(--text-primary)",
  },
  role: {
    color: "var(--accent-primary)",
    fontWeight: 600,
    fontSize: "0.88rem",
  },
  mission: {
    color: "var(--text-secondary)",
    fontSize: "0.92rem",
    lineHeight: 1.65,
    minHeight: "74px",
  },
  link: {
    marginTop: "2px",
    color: "var(--text-primary)",
    textDecoration: "none",
    fontSize: "0.88rem",
    fontWeight: 600,
  },
};

export default FoundersSection;
