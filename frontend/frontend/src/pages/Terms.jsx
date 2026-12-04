import Card from "../components/common/Card";
import SectionHeader from "../components/common/SectionHeader";
import PageContainer from "../components/layout/PageContainer";

const Terms = () => {
  return (
    <PageContainer maxWidth="980px">
      <SectionHeader
        title="Terms of Use"
        subtitle="Core usage terms for Sambhav digital protection workflows."
      />

      <Card variant="elevated" padding="lg" style={styles.card}>
        <section style={styles.section}>
          <h2 style={styles.heading}>Acceptance</h2>
          <p style={styles.text}>
            By using this system, users accept platform rules, role-based controls, and policy flow
            checks defined in the current application release.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Simulation Disclaimer</h2>
          <p style={styles.text}>
            Sambhav is an academic simulation and not a regulated insurance product. Features and
            outputs are for project demonstration and evaluation.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>No Financial Liability</h2>
          <p style={styles.text}>
            Platform results, claim statuses, and policy outputs do not constitute legal or financial
            liability commitments outside this prototype scope.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Admin Authority</h2>
          <p style={styles.text}>
            Authorized admin users may review and update claim statuses based on available evidence
            and workflow controls provided within the system.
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

export default Terms;
