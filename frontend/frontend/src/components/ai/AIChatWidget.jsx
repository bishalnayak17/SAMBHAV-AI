import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";

const QUICK_QUESTIONS = [
  "How does DBS scoring work?",
  "What's covered in my policy?",
  "How do I file a claim?",
  "What is FIR-light claim process?",
  "How can I improve my risk score?"
];

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: "assistant",
      content: "Hi! I'm Sambhav AI. Ask me anything about digital fraud, DBS scores, policies, or claims.",
      timestamp: Date.now(),
      source: "groq",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const send = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", content: text, timestamp: Date.now() },
    ]);
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", { message: text });
      const reply = res?.data?.reply || "I couldn't reach the AI service. Please try again in a moment.";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: reply,
          timestamp: Date.now(),
          source: res?.data?.source || "local",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: "I'm having trouble connecting right now. Please try again shortly.",
          timestamp: Date.now(),
          source: "local",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
    send();
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen((v) => !v)}
        style={styles.toggle}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
      >
        {isOpen ? "✕" : "🤖 Ask Sambhav AI"}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            style={styles.panel}
            role="dialog"
            aria-label="Sambhav AI chat"
          >
            <div style={styles.header}>
              <div>
                <div style={styles.title}>Sambhav AI Assistant</div>
                <div style={styles.subtitle}>
                  <span
                    style={{
                      ...styles.dot,
                      backgroundColor: loading ? "#f59e0b" : "#10b981",
                    }}
                  />
                  {loading ? "Thinking…" : "Ready to help"}
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={styles.closeBtn}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div style={styles.messages}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={
                      m.role === "user" ? styles.userBubble : styles.botBubble
                    }
                  >
                    <p style={styles.text}>{m.content}</p>
                    {m.role === "assistant" && (
                      <span style={styles.badge}>
                        {m.source === "groq" ? "🧠 AI" : "⚡ Local"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div style={styles.quickWrap}>
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => handleQuickQuestion(q)}
                  style={styles.quickBtn}
                >
                  {q}
                </button>
              ))}
              <button
                onClick={() => handleQuickQuestion("Analyze My Risk")}
                style={styles.quickBtnHighlight}
              >
                🔍 Analyze My Risk
              </button>
            </div>

            <div style={styles.inputRow}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask about fraud, DBS, policies…"
                style={styles.input}
                disabled={loading}
                aria-label="Message"
              />
              <button
                onClick={() => send()}
                disabled={loading || !input.trim()}
                style={{
                  ...styles.sendBtn,
                  opacity: loading || !input.trim() ? 0.55 : 1,
                }}
                aria-label="Send"
              >
                {loading ? "…" : "➤"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const styles = {
  toggle: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: 1200,
    padding: "12px 18px",
    borderRadius: "50px",
    border: "none",
    background: "linear-gradient(135deg, var(--accent-primary) 0%, #1a5c42 100%)",
    color: "#fff",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(31, 77, 58, 0.3)",
  },
  panel: {
    position: "fixed",
    bottom: "90px",
    right: "24px",
    zIndex: 1200,
    width: "min(380px, calc(100vw - 48px))",
    maxHeight: "560px",
    backgroundColor: "var(--surface, #fff)",
    border: "1px solid var(--border, #e5e5e5)",
    borderRadius: "16px",
    boxShadow: "0 20px 48px rgba(0, 0, 0, 0.18)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    fontFamily: "Inter, sans-serif",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 16px",
    backgroundColor: "var(--surface-alt, #f7f4ef)",
    borderBottom: "1px solid var(--border, #e5e5e5)",
  },
  title: { fontSize: "15px", fontWeight: 600, color: "var(--text-primary)" },
  subtitle: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  dot: { width: "8px", height: "8px", borderRadius: "50%" },
  closeBtn: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    border: "1px solid var(--border, #e5e5e5)",
    backgroundColor: "#fff",
    cursor: "pointer",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxHeight: "320px",
  },
  userBubble: {
    maxWidth: "85%",
    padding: "10px 14px",
    borderRadius: "16px 16px 4px 16px",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
  },
  botBubble: {
    maxWidth: "85%",
    padding: "10px 14px",
    borderRadius: "16px 16px 16px 4px",
    backgroundColor: "var(--surface-alt, #f7f4ef)",
    border: "1px solid var(--border, #e5e5e5)",
    color: "var(--text-primary)",
  },
  text: { margin: 0, fontSize: "14px", lineHeight: 1.55, whiteSpace: "pre-wrap" },
  badge: { display: "inline-block", marginTop: "6px", fontSize: "10px", opacity: 0.7 },
  quickWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    padding: "0 16px 12px",
  },
  quickBtn: {
    padding: "6px 10px",
    borderRadius: "20px",
    border: "1px solid var(--border, #e5e5e5)",
    backgroundColor: "#fff",
    color: "var(--text-secondary)",
    fontSize: "12px",
    cursor: "pointer",
  },
  quickBtnHighlight: {
    padding: "6px 10px",
    borderRadius: "20px",
    border: "1px solid var(--accent-primary)",
    backgroundColor: "rgba(31, 77, 58, 0.08)",
    color: "var(--accent-primary)",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
  },
  inputRow: {
    display: "flex",
    gap: "8px",
    padding: "12px 16px",
    borderTop: "1px solid var(--border, #e5e5e5)",
    backgroundColor: "var(--surface-alt, #f7f4ef)",
  },
  input: {
    flex: 1,
    minHeight: "40px",
    padding: "0 14px",
    borderRadius: "20px",
    border: "1px solid var(--border, #e5e5e5)",
    fontSize: "14px",
    outline: "none",
  },
  sendBtn: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    fontSize: "16px",
    cursor: "pointer",
  },
};

export default AIChatWidget;