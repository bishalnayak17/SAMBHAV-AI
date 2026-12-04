import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";

const AIChatAssistant = ({ userContext = {} }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: "assistant",
      content: "Hello! I'm Sambhav AI, your digital protection assistant. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setLoading(true);
    setError("");

    const newUserMessage = {
      id: Date.now(),
      role: "user",
      content: userMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);

    try {
      const res = await api.post("/ai/chat", {
        message: userMessage
      });

      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || "Chat failed");
      }

      const assistantMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: res.data?.reply || "I'm having trouble responding right now. Please try again.",
        timestamp: new Date(),
        source: res.data?.source
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: "I'm experiencing some issues. Please try again in a moment.",
        timestamp: new Date(),
        error: true
      };
      setMessages(prev => [...prev, errorMessage]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
    handleSend({ preventDefault: () => {} });
  };

  const quickQuestions = [
    "How does DBS scoring work?",
    "What's covered in my policy?",
    "How do I file a claim?",
    "What is FIR-light claim process?",
    "How can I improve my risk score?"
  ];

  return (
    <>
      {/* Chat Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        style={styles.toggleButton}
        animate={{ scale: isOpen ? 0.95 : 1 }}
        className="ai-chat-toggle"
        aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
      >
        <span style={styles.toggleIcon} aria-hidden="true">
          {isOpen ? "✕" : "🤖"}
        </span>
        <span style={styles.toggleText} className="toggle-text">
          {isOpen ? "Close" : "AI Assistant"}
        </span>
        {!isOpen && (
          <motion.span
            style={styles.notificationBadge}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            AI
          </motion.span>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={styles.chatWindow}
            ref={chatContainerRef}
            role="dialog"
            aria-label="AI Assistant Chat"
          >
            {/* Header */}
            <div style={styles.header}>
              <div style={styles.headerLeft}>
                <div style={styles.avatar} aria-hidden="true">🤖</div>
                <div>
                  <div style={styles.title}>Sambhav AI Assistant</div>
                  <div style={styles.subtitle}>
                    <span style={{ ...styles.statusDot, backgroundColor: loading ? "#f59e0b" : "#10b981" }} />
                    {loading ? "Thinking..." : "Ready to help"}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={styles.closeButton}
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div style={styles.messagesContainer} ref={chatContainerRef}>
              <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05, duration: 0.2 }}
                    style={{
                      ...styles.messageWrapper,
                      justifyContent: message.role === "user" ? "flex-end" : "flex-start"
                    }}
                  >
                    <div
                      style={{
                        ...styles.messageBubble,
                        ...(message.role === "user" ? styles.userBubble : styles.assistantBubble),
                        ...(message.error ? styles.errorBubble : {})
                      }}
                      role={message.role === "assistant" ? "status" : undefined}
                      aria-live="polite"
                    >
                      <p style={styles.messageText}>{message.content}</p>
                      <div style={styles.messageMeta}>
                        <span style={styles.timestamp}>
                          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {message.source && (
                          <span style={styles.sourceBadge}>
                            {message.source === "gemini" ? "🧠 AI" : "⚡ Local"}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions */}
            {!loading && messages.length <= 3 && (
              <div style={styles.quickQuestions}>
                <p style={styles.quickLabel}>Quick questions:</p>
                <div style={styles.quickButtons}>
                  {quickQuestions.map((q, i) => (
                    <motion.button
                      key={q}
                      onClick={() => handleQuickQuestion(q)}
                      style={styles.quickButton}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.2 }}
                    >
                      {q}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSend} style={styles.inputArea}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me about policies, claims, DBS, fraud protection..."
                style={styles.input}
                disabled={loading}
                aria-label="Chat message"
                autoFocus
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                style={{
                  ...styles.sendButton,
                  opacity: !input.trim() || loading ? 0.6 : 1,
                  cursor: !input.trim() || loading ? "not-allowed" : "pointer"
                }}
                aria-label="Send message"
              >
                {loading ? (
                  <span style={styles.spinner} aria-hidden="true">⋯</span>
                ) : (
                  "➤"
                )}
              </button>
            </form>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={styles.error}
              >
                {error}
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const styles = {
  toggleButton: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 18px",
    borderRadius: "50px",
    border: "none",
    background: "linear-gradient(135deg, var(--accent-primary) 0%, #1a5c42 100%)",
    color: "#fff",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(31, 77, 58, 0.3)",
    transition: "all 0.2s ease",
  },
  toggleIcon: {
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  toggleText: {
    display: "none",
    whiteSpace: "nowrap",
  },
  notificationBadge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    background: "#f59e0b",
    color: "#fff",
    fontSize: "10px",
    fontWeight: 700,
    display: "grid",
    placeItems: "center",
  },
  chatWindow: {
    position: "fixed",
    bottom: "90px",
    right: "24px",
    zIndex: 1000,
    width: "min(380px, calc(100vw - 48px))",
    maxHeight: "500px",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    boxShadow: "0 20px 48px rgba(0, 0, 0, 0.15)",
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
    backgroundColor: "var(--surface-alt)",
    borderBottom: "1px solid var(--border)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  avatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--accent-primary) 0%, #1a5c42 100%)",
    display: "grid",
    placeItems: "center",
    fontSize: "16px",
  },
  title: {
    fontSize: "15px",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  subtitle: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    color: "var(--text-secondary)",
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  closeButton: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text-secondary)",
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    fontSize: "16px",
    fontWeight: 600,
    transition: "all 0.2s ease",
  },
  messagesContainer: {
    flex: 1,
    overflowY: "auto",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    maxHeight: "320px",
  },
  messageWrapper: {
    display: "flex",
    width: "100%",
  },
  messageBubble: {
    maxWidth: "85%",
    padding: "12px 14px",
    borderRadius: "16px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
  },
  userBubble: {
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    borderBottomRightRadius: "4px",
  },
  assistantBubble: {
    backgroundColor: "var(--surface-alt)",
    color: "var(--text-primary)",
    border: "1px solid var(--border)",
    borderBottomLeftRadius: "4px",
  },
  errorBubble: {
    borderColor: "#ef4444",
    backgroundColor: "#fef2f2",
  },
  messageText: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.55,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  messageMeta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "6px",
    gap: "8px",
  },
  timestamp: {
    fontSize: "11px",
    opacity: 0.7,
  },
  sourceBadge: {
    fontSize: "10px",
    padding: "2px 6px",
    borderRadius: "4px",
    backgroundColor: "rgba(0,0,0,0.08)",
    fontWeight: 600,
  },
  quickQuestions: {
    padding: "0 16px 12px",
    borderTop: "1px solid var(--border)",
  },
  quickLabel: {
    margin: "0 0 8px",
    fontSize: "12px",
    color: "var(--text-secondary)",
    fontWeight: 500,
  },
  quickButtons: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  quickButton: {
    padding: "6px 10px",
    borderRadius: "20px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text-secondary)",
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap",
  },
  inputArea: {
    display: "flex",
    gap: "8px",
    padding: "12px 16px",
    borderTop: "1px solid var(--border)",
    backgroundColor: "var(--surface-alt)",
  },
  input: {
    flex: 1,
    minHeight: "44px",
    padding: "0 14px",
    borderRadius: "22px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s ease",
  },
  sendButton: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "var(--accent-primary)",
    color: "#fff",
    fontSize: "18px",
    fontWeight: 600,
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    transition: "transform 0.2s ease, background-color 0.2s ease",
  },
  spinner: {
    animation: "spin 1s linear infinite",
  },
  error: {
    margin: "0 16px 12px",
    padding: "8px 12px",
    borderRadius: "8px",
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    fontSize: "12px",
  },
};

export default AIChatAssistant;