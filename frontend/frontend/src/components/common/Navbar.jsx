import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import sambhavLockup from "../../assets/branding/sambhav-lockup.svg";
import { useAuth } from "../../context/AuthContext";

const MOBILE_BREAKPOINT = 900;

const getIsMobile = () => {
  if (typeof window === "undefined") return false;
  return window.innerWidth <= MOBILE_BREAKPOINT;
};

const Navbar = () => {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(getIsMobile);
  const [hoveredLink, setHoveredLink] = useState("");

  const navLinks = useMemo(
    () => [
      { label: "Home", to: "/" },
      { label: "DBS", to: "/dbs" },
      { label: "Plans", to: isAuthenticated ? "/plans" : "/login" },
    ],
    [isAuthenticated],
  );

  const cta = isAuthenticated
    ? { label: "Go to Dashboard", to: "/dashboard" }
    : { label: "Login", to: "/login" };

  // Admin link - always visible for admin access
  const adminLink = { label: "Admin", to: "/admin/login" };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    const onResize = () => {
      const nextMobile = getIsMobile();
      setIsMobile(nextMobile);
      if (!nextMobile) setMenuOpen(false);
    };

    onScroll();
    onResize();
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <nav
        style={{
          ...styles.nav,
          height: scrolled ? "66px" : "76px",
          backgroundColor: scrolled ? "rgba(247, 244, 239, 0.92)" : "rgba(247, 244, 239, 0.72)",
          borderBottomColor: scrolled ? "var(--border)" : "transparent",
          boxShadow: scrolled ? "0 8px 20px rgba(0, 0, 0, 0.06)" : "none",
        }}
      >
        <div style={styles.inner}>
          <Link to="/" style={styles.logo}>
            <img src={sambhavLockup} alt="Sambhav" style={styles.logoImage} />
          </Link>

          {!isMobile ? (
            <div style={styles.desktopArea}>
              <div style={styles.links}>
                {navLinks.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    style={{
                      ...styles.link,
                      color: hoveredLink === item.label ? "var(--accent-primary)" : "var(--text-secondary)",
                      transform: hoveredLink === item.label ? "scale(1.08)" : "scale(1)",
                    }}
                    onMouseEnter={() => setHoveredLink(item.label)}
                    onMouseLeave={() => setHoveredLink("")}
                  >
                    <span style={styles.linkText}>{item.label}</span>
                  </Link>
                ))}
                {/* Admin Link */}
                <Link
                  key="admin"
                  to={adminLink.to}
                  style={{
                    ...styles.link,
                    color: hoveredLink === adminLink.label ? "var(--accent-primary)" : "var(--text-secondary)",
                    transform: hoveredLink === adminLink.label ? "scale(1.08)" : "scale(1)",
                  }}
                  onMouseEnter={() => setHoveredLink(adminLink.label)}
                  onMouseLeave={() => setHoveredLink("")}
                >
                  <span style={styles.linkText}>{adminLink.label}</span>
                </Link>
              </div>
              <Link
                to={cta.to}
                style={{
                  ...styles.cta,
                  transform: hoveredLink === "cta" ? "scale(1.03)" : "scale(1)",
                }}
                onMouseEnter={() => setHoveredLink("cta")}
                onMouseLeave={() => setHoveredLink("")}
              >
                {cta.label}
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              style={styles.menuButton}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              <span style={{ ...styles.menuBar, transform: menuOpen ? "translateY(6px) rotate(45deg)" : "none" }} />
              <span style={{ ...styles.menuBar, opacity: menuOpen ? 0 : 1 }} />
              <span style={{ ...styles.menuBar, transform: menuOpen ? "translateY(-6px) rotate(-45deg)" : "none" }} />
            </button>
          )}
        </div>
      </nav>

      {isMobile ? (
        <div
          style={{
            ...styles.drawerOverlay,
            opacity: menuOpen ? 1 : 0,
            pointerEvents: menuOpen ? "auto" : "none",
          }}
          onClick={() => setMenuOpen(false)}
        >
          <aside
            style={{
              ...styles.drawer,
              transform: menuOpen ? "translateX(0)" : "translateX(100%)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.drawerHeader}>
              <span style={styles.drawerTitle}>Menu</span>
              <button type="button" style={styles.closeButton} onClick={() => setMenuOpen(false)}>
                Close
              </button>
            </div>

            <div style={styles.drawerLinks}>
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  style={styles.drawerLink}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {/* Admin Link in mobile drawer */}
              <Link
                key="admin"
                to={adminLink.to}
                style={styles.drawerLink}
                onClick={() => setMenuOpen(false)}
              >
                {adminLink.label}
              </Link>
            </div>

            <Link to={cta.to} style={styles.drawerCta} onClick={() => setMenuOpen(false)}>
              {cta.label}
            </Link>
          </aside>
        </div>
      ) : null}
    </>
  );
};

const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    width: "100%",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid",
    transition: "all 260ms ease",
  },
  inner: {
    maxWidth: "1200px",
    margin: "0 auto",
    height: "100%",
    padding: "0 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "30px",
  },
  logo: {
    display: "inline-flex",
    alignItems: "center",
    textDecoration: "none",
  },
  logoImage: {
    height: "28px",
    width: "auto",
    display: "block",
  },
  desktopArea: {
    display: "flex",
    alignItems: "center",
    gap: "40px",
  },
  links: {
    display: "flex",
    alignItems: "center",
    gap: "32px",
  },
  link: {
    color: "var(--text-secondary)",
    textDecoration: "none",
    fontSize: "0.89rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    position: "relative",
    paddingBottom: "2px",
    transition: "color 220ms ease, transform 220ms ease",
  },
  linkText: {
    position: "relative",
    display: "inline-block",
  },
  cta: {
    textDecoration: "none",
    color: "#fff",
    backgroundColor: "var(--accent-primary)",
    borderRadius: "10px",
    padding: "10px 14px",
    fontSize: "0.9rem",
    fontWeight: 600,
    boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
    transition: "transform 220ms ease, box-shadow 220ms ease, background-color 220ms ease",
  },
  menuButton: {
    display: "inline-flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "4px",
    width: "42px",
    height: "42px",
    borderRadius: "9px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface)",
    cursor: "pointer",
    padding: "0 10px",
  },
  menuBar: {
    display: "block",
    width: "100%",
    height: "2px",
    backgroundColor: "var(--text-primary)",
    transition: "all 220ms ease",
  },
  drawerOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 60,
    backgroundColor: "rgba(0, 0, 0, 0.28)",
    transition: "opacity 240ms ease",
  },
  drawer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: "min(86vw, 340px)",
    backgroundColor: "var(--surface)",
    borderLeft: "1px solid var(--border)",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    transition: "transform 280ms ease",
    boxShadow: "-12px 0 32px rgba(0,0,0,0.14)",
  },
  drawerHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  drawerTitle: {
    color: "var(--text-primary)",
    fontWeight: 600,
  },
  closeButton: {
    border: "1px solid var(--border)",
    backgroundColor: "var(--surface-alt)",
    borderRadius: "8px",
    padding: "8px 10px",
    color: "var(--text-secondary)",
    cursor: "pointer",
  },
  drawerLinks: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  drawerLink: {
    textDecoration: "none",
    color: "var(--text-primary)",
    backgroundColor: "var(--surface-alt)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "12px 10px",
    fontWeight: 500,
  },
  drawerCta: {
    marginTop: "auto",
    textDecoration: "none",
    color: "#fff",
    backgroundColor: "var(--accent-primary)",
    borderRadius: "10px",
    padding: "12px 10px",
    textAlign: "center",
    fontWeight: 600,
  },
};

export default Navbar;
