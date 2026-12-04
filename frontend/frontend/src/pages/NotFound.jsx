import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import PageContainer from "../components/layout/PageContainer";
import { useAuth } from "../context/AuthContext";

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const target = user ? "/dashboard" : "/";
  const label = user ? "Go to Dashboard" : "Go to Home";

  return (
    <PageContainer maxWidth="720px" style={styles.container}>
      <div style={styles.box}>
        <h1 style={styles.title}>Page Not Found</h1>
        <p style={styles.text}>The page you requested does not exist or has been moved.</p>
        <Button onClick={() => navigate(target, { replace: true })}>{label}</Button>
      </div>
    </PageContainer>
  );
};

const styles = {
  container: {
    minHeight: "calc(100vh - 180px)",
    display: "grid",
    placeItems: "center",
  },
  box: {
    width: "100%",
    maxWidth: "560px",
    border: "1px solid var(--border)",
    borderRadius: "14px",
    backgroundColor: "var(--surface)",
    boxShadow: "var(--shadow-soft)",
    padding: "28px 24px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    alignItems: "center",
  },
  title: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "clamp(1.8rem, 3vw, 2.3rem)",
  },
  text: {
    margin: 0,
    color: "var(--text-secondary)",
    maxWidth: "420px",
  },
};

export default NotFound;
