import Card from "../components/common/Card";
import SectionHeader from "../components/common/SectionHeader";
import PageContainer from "../components/layout/PageContainer";

const Contact = () => {
  return (
    <PageContainer maxWidth="900px">
      <SectionHeader
        title="Contact"
        subtitle="Academic project contact information for Sambhav."
      />

      <Card variant="elevated" padding="lg" style={styles.card}>
        <section style={styles.section}>
          <h2 style={styles.heading}>Project Team</h2>
          <p style={styles.text}>Sambhav Development Team</p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Institution</h2>
          <p style={styles.text}>The Fourth Domain</p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.heading}>Demo Email</h2>
          <p style={styles.text}>sambhav-demo@academic.local</p>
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

export default Contact;
