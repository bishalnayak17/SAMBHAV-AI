import React from "react";
import Card from "../common/Card";

const PolicyPurchaseConfirmation = ({ policyName }) => {
  return (
    <Card variant="elevated" padding="lg" style={{ width: "90%", margin: "20px auto" }}>
      <div style={{ padding: "24px", textAlign: "center" }}>
        <h3 style={{
          color: "var(--accent-primary)",
          fontWeight: 700,
          margin: "0 0 16px 0",
          textTransform: "uppercase",
          letterSpacing: "0.05em"
        }}>
          Policy Purchase Successful
        </h3>
        <p style={{
          color: "var(--text-primary)",
          fontSize: "16px",
          margin: "16px 0",
          lineHeight: 1.5
        }}>
          Congratulations! You have successfully purchased <strong>{policyName}</strong> policy.
        </p>
        <p style={{
          color: "var(--text-secondary)",
          fontSize: "14px",
          margin: "16px 0 0 0"
        }}>
          Your digital protection is now active. You can view your policy details in the <strong>Policies</strong> section.
        </p>
        <div style={{
          marginTop: "24px",
          display: "flex",
          justifyContent: "center"
        }}>
          <button
            onClick={() => window.history.back()}
            style={{
              padding: "12px 24px",
              backgroundColor: "var(--accent-primary)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "15px"
            }}
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </Card>
  );
};

export default PolicyPurchaseConfirmation;