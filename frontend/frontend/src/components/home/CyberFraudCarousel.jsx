import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import api from "../../services/api";

// Category-based SVG placeholders so images always match the news topic
// and never break due to external link rot
const CATEGORY_PLACEHOLDERS = {
  "UPI Fraud": `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3EUPI Fraud%3C/text%3E%3C/svg%3E`,
  "OTP Fraud": `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3EOTP Fraud%3C/text%3E%3C/svg%3E`,
  "Loan Scam": `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3ELoan Scam%3C/text%3E%3C/svg%3E`,
  Phishing: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3EPhishing%3C/text%3E%3C/svg%3E`,
  "Job Scam": `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3EJob Scam%3C/text%3E%3C/svg%3E`,
  "Digital Arrest": `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3EDigital Arrest%3C/text%3E%3C/svg%3E`,
  "Crypto Fraud": `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23f3f4f6'/%3E%3Ccircle cx='400' cy='225' r='120' fill='%23e5e7eb'/%3E%3Ctext x='400' y='225' dominant-baseline='middle' text-anchor='middle' fill='%23374151' font-family='Inter, sans-serif' font-size='24' font-weight='600'%3ECrypto Fraud%3C/text%3E%3C/svg%3E`,
};

const getCategoryPlaceholder = (category) => CATEGORY_PLACEHOLDERS[category];

const SEVERITY_META = {
  critical: { label: "CRITICAL", color: "#dc2626", bg: "rgba(220,38,38,0.12)" },
  high: { label: "HIGH RISK", color: "#ea580c", bg: "rgba(234,88,12,0.12)" },
  medium: { label: "WATCH", color: "#d97706", bg: "rgba(217,119,6,0.12)" },
};

const CyberFraudCarousel = () => {
  const [newsItems, setNewsItems] = useState([]);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const trackRef = useRef(null);

  // Responsive cards-per-view
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 640) setPerView(1);
      else if (w < 1024) setPerView(2);
      else setPerView(3);
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  // Fetch fraud news
  useEffect(() => {
    let mounted = true;
    const fetchNews = async () => {
      try {
        const res = await api.get("/news/fraud");
        const list = res?.data?.data;
        if (mounted && Array.isArray(list) && list.length) {
          setNewsItems(list);
        }
      } catch (err) {
        console.error("Failed to fetch fraud news:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchNews();
    return () => {
      mounted = false;
    };
  }, []);

  const maxIndex = Math.max(0, newsItems.length - perView);

  const next = useCallback(() => {
    setIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const prev = () => {
    setIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  // Auto-swipe every 4.5s (pause on hover)
  useEffect(() => {
    if (paused || loading || newsItems.length <= perView) return undefined;
    const timer = setInterval(next, 4500);
    return () => clearInterval(timer);
  }, [paused, loading, newsItems.length, perView, next]);

  // Keep index in range when perView changes
  useEffect(() => {
    if (index > maxIndex) setIndex(maxIndex);
  }, [maxIndex, index]);

  const cardWidthPct = 100 / perView;

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div>
          <p style={styles.eyebrow}>LIVE FRAUD INTEL • INDIA & GLOBAL</p>
          <h2 style={styles.title}>Cyber frauds happening right now</h2>
          <p style={styles.subtitle}>
            Real-world scam patterns trending across India — stay a step ahead of the fraudsters.
          </p>
        </div>
        <div style={styles.controls}>
          <button type="button" onClick={prev} style={styles.arrowBtn} aria-label="Previous">
            ‹
          </button>
          <button type="button" onClick={next} style={styles.arrowBtn} aria-label="Next">
            ›
          </button>
        </div>
      </div>

      <div
        style={styles.viewport}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {loading ? (
          <div style={styles.loadingRow}>
            {[0, 1, 2].map((n) => (
              <div key={n} style={styles.skeletonCard} />
            ))}
          </div>
        ) : (
          <motion.div
            ref={trackRef}
            style={styles.track}
            animate={{ transform: `translateX(-${index * cardWidthPct}%)` }}
            transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.6 }}
          >
            {newsItems.map((item, i) => {
              const sev = SEVERITY_META[item.severity] || SEVERITY_META.medium;
              return (
                <div key={item.id ?? i} style={{ ...styles.slide, width: `${cardWidthPct}%` }}>
                  <article style={styles.card}>
                    <div style={styles.imageWrap}>
                      <img
                        src={item.imageUrl || getCategoryPlaceholder(item.category)}
                        alt={item.title}
                        style={styles.image}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const wrap = e.currentTarget.parentElement;
                          wrap.style.backgroundColor = "var(--surface-alt)";
                          wrap.style.display = "flex";
                          wrap.style.alignItems = "center";
                          wrap.style.justifyContent = "center";
                          const div = document.createElement("div");
                          div.innerHTML = getCategoryPlaceholder(item.category);
                          wrap.appendChild(div.firstChild);
                        }}
                      />
                      <span
                        style={{
                          ...styles.severity,
                          color: sev.color,
                          backgroundColor: sev.bg,
                        }}
                      >
                        {sev.label}
                      </span>
                    </div>
                    <div style={styles.cardBody}>
                      <span style={styles.category}>{item.category}</span>
                      <h3 style={styles.cardTitle}>{item.title}</h3>
                      <p style={styles.cardDesc}>{item.description}</p>
                      <div style={styles.cardFooter}>
                        <span style={styles.source}>
                          {item.source} • {item.date}
                        </span>
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noreferrer noopener"
                          style={styles.readMore}
                        >
                          Read More →
                        </a>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>

      <div style={styles.dots}>
        {Array.from({ length: maxIndex + 1 }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            style={{
              ...styles.dot,
              width: i === index ? "26px" : "8px",
              backgroundColor: i === index ? "var(--accent-primary)" : "var(--border)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    width: "100%",
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  header: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "16px",
    flexWrap: "wrap",
  },
  eyebrow: {
    color: "var(--accent-primary)",
    fontSize: "0.78rem",
    letterSpacing: "0.12em",
    fontWeight: 700,
    margin: 0,
  },
  title: {
    fontFamily: "Playfair Display, serif",
    fontSize: "clamp(1.6rem, 2.8vw, 2.4rem)",
    margin: "8px 0 6px",
    color: "var(--text-primary)",
  },
  subtitle: {
    margin: 0,
    color: "var(--text-secondary)",
    fontSize: "0.95rem",
    maxWidth: "560px",
    lineHeight: 1.55,
  },
  controls: {
    display: "flex",
    gap: "10px",
  },
  arrowBtn: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text-primary)",
    fontSize: "22px",
    lineHeight: 1,
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    transition: "transform 200ms ease, background-color 200ms ease",
  },
  viewport: {
    overflow: "hidden",
    width: "100%",
  },
  loadingRow: {
    display: "flex",
    gap: "16px",
  },
  skeletonCard: {
    flex: 1,
    height: "360px",
    borderRadius: "16px",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
  },
  track: {
    display: "flex",
    gap: "0",
    willChange: "transform",
  },
  slide: {
    flexShrink: 0,
    padding: "0 8px",
    boxSizing: "border-box",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    overflow: "hidden",
    height: "100%",
    boxShadow: "var(--shadow-soft)",
    transition: "transform 240ms ease, box-shadow 240ms ease",
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    height: "180px",
    overflow: "hidden",
    backgroundColor: "var(--surface-alt)",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  severity: {
    position: "absolute",
    top: "12px",
    left: "12px",
    padding: "5px 10px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "0.06em",
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "18px",
    flex: 1,
  },
  category: {
    alignSelf: "flex-start",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "var(--accent-primary)",
    backgroundColor: "rgba(31,77,58,0.08)",
    padding: "3px 8px",
    borderRadius: "6px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.02rem",
    lineHeight: 1.4,
    color: "var(--text-primary)",
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  cardDesc: {
    margin: 0,
    fontSize: "0.88rem",
    lineHeight: 1.55,
    color: "var(--text-secondary)",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  cardFooter: {
    marginTop: "auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    paddingTop: "10px",
    borderTop: "1px solid var(--border)",
  },
  source: {
    fontSize: "11px",
    color: "var(--text-secondary)",
  },
  readMore: {
    color: "var(--accent-primary)",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: "0.85rem",
    whiteSpace: "nowrap",
  },
  dots: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
  },
  dot: {
    height: "8px",
    borderRadius: "999px",
    border: "none",
    cursor: "pointer",
    padding: 0,
    transition: "width 260ms ease, background-color 260ms ease",
  },
};

export default CyberFraudCarousel;
