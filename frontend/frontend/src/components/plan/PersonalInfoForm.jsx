import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageContainer from "../layout/PageContainer";
import SectionHeader from "../common/SectionHeader";
import Button from "../common/Button";
import Card from "../common/Card";
import api from "../../services/api";

const PersonalInfoForm = ({
  planName,
  duration,
  endDate,
  initialAadhar,
  initialName,
  initialPhone,
  onNext
}) => {
  const [aadharNumber, setAadharNumber] = useState(initialAadhar || '');
  const [name, setName] = useState(initialName || '');
  const [mobileNumber, setMobileNumber] = useState(initialPhone || '');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Indian states list
  const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands",
    "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Lakshadweep",
    "Delhi", "Puducherry"
  ];

  // Fetch pre-filled user info if not provided initially
  useEffect(() => {
    let mounted = true;
    const fetchUserInfo = async () => {
      try {
        if (!Number.isFinite(initialAadhar) || initialAadhar <= 0) {
          const res = await api.get("/user/summary");
          if (mounted && res?.data?.success) {
            const summary = res.data.data || {};
            setAadharNumber(summary.aadhar_number || '');
            setName(summary.name || '');
            setMobileNumber(summary.phone || '');
          }
        }
      } catch (err) {
        // Non-fatal, keep defaults
      }
    };
    fetchUserInfo();
    return () => { mounted = false; };
  }, [initialAadhar]);

  const handleNext = async () => {
    if (!aadharNumber.trim() || !name.trim() || !mobileNumber.trim() || !paymentMethod || !state || !city) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Save personal info to DB
      const res = await api.post("/user/personal-info", {
        aadhar_number: aadharNumber,
        name: name.trim(),
        mobile_number: mobileNumber,
        payment_method: paymentMethod,
        address_line1: addressLine1,
        address_line2: addressLine2,
        state,
        city,
        pin_code: pinCode || undefined,
      });

      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Failed to save personal info");
      }

      // Call next callback (navigate to premium/confirmation)
      setShowSuccess(true);
      onNext();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Could not save personal information. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ textAlign: "center", padding: "40px" }}
      >
        <h2 style={{ margin: "0 0 16px", color: "var(--accent-primary)" }}>
          Information Saved Successfully
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
          Your personal details have been recorded. Please proceed to payment.
        </p>
        <button
          onClick={() => window.location.href = "/plans"}
          style={{
            padding: "12px 24px",
            backgroundColor: "var(--accent-primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "15px",
          }}
        >
          Return to Dashboard
        </button>
      </motion.div>
    );
  }

  return (
    <PageContainer>
      <SectionHeader
        title="Personal Information"
        subtitle="Please provide your details for policy documentation"
      />

      <div style={styles.formContainer}>
        {/* Aadhar & Name Section */}
        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.sectionTitle}>Aadhar & Name</h3>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Aadhar Number</label>
            <input
              type="text"
              value={aadharNumber}
              onChange={(e) => setAadharNumber(e.target.value.trim())}
              placeholder="1234 5678 9012"
              style={styles.input}
              pattern="[0-9]{4}\\s[0-9]{4}\\s[0-9]{4}"
              inputMode="numeric"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="As on Aadhar card"
              style={styles.input}
            />
          </div>
        </Card>

        {/* Mobile Number */}
        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.sectionTitle}>Contact Information</h3>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mobile Number</label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.trim())}
              placeholder="98765 12345"
              style={styles.input}
              inputMode="tel"
            />
          </div>
        </Card>

        {/* Payment Method */}
        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.sectionTitle}>Payment Method</h3>

          <div style={styles.radioGroup}>
            <label style={styles.radioLabel}>
              <input
                type="radio"
                value="UPI"
                checked={paymentMethod === "UPI"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                disabled={loading}
              />
              <span>UPI</span>
            </label>
            <label style={styles.radioLabel}>
              <input
                type="radio"
                value="Debit Card"
                checked={paymentMethod === "Debit Card"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                disabled={loading}
              />
              <span>Debit Card</span>
            </label>
            <label style={styles.radioLabel}>
              <input
                type="radio"
                value="Net Banking"
                checked={paymentMethod === "Net Banking"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                disabled={loading}
              />
              <span>Net Banking</span>
            </label>
          </div>
          <p style={styles.radioNote}>Select your preferred payment method</p>
        </Card>

        {/* Address */}
        <Card variant="elevated" padding="md" style={styles.infoCard}>
          <h3 style={styles.sectionTitle}>Address</h3>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Address Line 1</label>
            <input
              type="text"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value.trim())}
              placeholder="Street, Building, Landmark"
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Address Line 2 (Optional)</label>
            <input
              type="text"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value.trim())}
              placeholder="Apt, Suite, Floor"
              style={styles.input}
            />
          </div>

          <div style={styles.selectGroup}>
            <label style={styles.label}>State</label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              style={styles.select}
              disabled={loading}
            >
              <option value="">Select State</option>
              {indianStates.map((stateOption) => (
                <option key={stateOption} value={stateOption}>
                  {stateOption}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>City / Village</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value.trim())}
              placeholder="Town, City, Village"
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Pin Code</label>
            <input
              type="text"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.trim())}
              placeholder="123456"
              style={styles.input}
              inputMode="numeric"
              maxLength="6"
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <div style={styles.actions}>
          {loading ? (
            <Button variant="loading" disabled>
              Saving...
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => window.history.back()}>
                Back
              </Button>
              <Button onClick={handleNext} disabled={loading} style={{ marginLeft: "10px" }}>
                {loading ? "Saving..." : "Next: Premium & Confirmation"}
              </Button>
            </>
          )}
        </div>
      </div>

      {error && <p style={styles.error}>• {error}</p>}
    </PageContainer>
  );
};

const styles = {
  formContainer: {
    maxWidth: "600px",
    margin: "0 auto",
    padding: "24px",
  },
  infoCard: {
    marginBottom: "20px",
    borderRadius: "12px",
  },
  sectionTitle: {
    margin: "0 0 16px",
    fontSize: "18px",
    color: "var(--text-primary)",
    borderBottom: "1px solid var(--border)",
    paddingBottom: "8px",
  },
  inputGroup: {
    marginBottom: "12px",
  },
  label: {
    display: "block",
    marginBottom: "6px",
    fontSize: "14px",
    color: "var(--text-secondary)",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    fontSize: "14px",
    color: "var(--text-primary)",
    backgroundColor: "var(--surface)",
    transition: "border-color 0.2s",
    "&:focus": {
      borderColor: "var(--accent-primary)",
      outline: "none",
    },
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    fontSize: "14px",
    color: "var(--text-primary)",
    backgroundColor: "var(--surface)",
    cursor: "pointer",
    "&:focus": {
      borderColor: "var(--accent-primary)",
      outline: "none",
    },
  },
  radioGroup: {
    display: "flex",
    gap: "20px",
    marginTop: "8px",
  },
  radioLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
    color: "var(--text-primary)",
    cursor: "pointer",
  },
  radioNote: {
    marginTop: "8px",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  selectGroup: {
    marginBottom: "12px",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px solid var(--border)",
  },
  error: {
    color: "#a12727",
    fontSize: "14px",
    margin: "10px 0",
    textAlign: "center",
  },
};

export default PersonalInfoForm;
