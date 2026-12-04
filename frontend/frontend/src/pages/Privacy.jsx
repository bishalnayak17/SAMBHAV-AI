import Card from "../components/common/Card";
import SectionHeader from "../components/common/SectionHeader";
import PageContainer from "../components/layout/PageContainer";

const Privacy = () => {
  return (
    <PageContainer maxWidth="980px">
      <SectionHeader
        title="Privacy Policy"
        subtitle="How Sambhav handles demo user information in this academic prototype."
      />

      <Card variant="elevated" padding="lg" style={styles.card}>
        <section style={styles.section}>
          <h2 style={styles.heading}>Data Collected</h2>
          <p style={styles.text}>
            Sambhav stores account details needed for authentication and policy workflows, including
            name, email, role, and activity records tied to policy, claim, and DBS flows.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Purpose</h2>
          <p style={styles.text}>
            Data is used to demonstrate prevention-first digital protection workflows, role-based
            access, and claim lifecycle tracking in an academic environment.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Storage</h2>
          <p style={styles.text}>
            Application records are stored in SQLite for local/project deployment usage. This setup
            is intended for demonstration and coursework, not production-grade personal data hosting.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Academic Disclaimer</h2>
          <p style={styles.text}>
            Sambhav is an academic prototype. Users should not submit sensitive personal or financial
            information beyond what is required for demo evaluation.
          </p>
        </section>
      </Card>
    </PageContainer>
  );
};

const styles = {
  card: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  heading: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "1.05rem",
  },
  text: {
    margin: 0,
    color: "var(--text-secondary)",
    lineHeight: 1.7,
    fontSize: "0.95rem",
  },
};

export default Privacy;
