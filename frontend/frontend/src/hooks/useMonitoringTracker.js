import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

// Pages whose entry is itself a meaningful "feature interaction" for the
// monitoring score (engagement with the platform's protective features).
const FEATURE_PAGES = {
  "/plans": "browsed_protection_plans",
  "/plans/confirm": "confirmed_plan",
  "/plans/purchase": "completed_purchase",
  "/policies": "reviewed_policies",
  "/receipt": "reviewed_receipt",
  "/claims/new": "initiated_claim",
  "/dbs-test": "completed_dbs_test",
  "/dbs": "viewed_dbs_score",
};

// Outbound / external links we want to record as link_click events.
const isOutboundLink = (href) => {
  if (!href) return false;
  try {
    const u = new URL(href, window.location.origin);
    return u.origin !== window.location.origin;
  } catch {
    return false;
  };
};

// useMonitoringTracker logs consented in-app activity to the backend.
// - Fires on route change (route_change + page_view).
// - Fires a feature_interaction for known protective-feature pages.
// - Captures outbound link clicks via a delegated document listener.
// All events are POSTed to /monitoring/track; the backend stores them only if
// the user has monitoring consent enabled, so nothing is recorded otherwise.
export const useMonitoringTracker = () => {
  const { token, user, isAdmin } = useAuth();
  const location = useLocation();
  const lastPath = useRef(null);

  // Track route changes.
  useEffect(() => {
    const path = location.pathname;
    if (!token || isAdmin || !path || path === lastPath.current) return;
    lastPath.current = path;

    const post = (payload) => {
      api.post("/monitoring/track", payload).catch(() => {
        /* silent by design — monitoring must never break the UI */
      });
    };

    post({ eventType: "route_change", pagePath: path });
    post({ eventType: "page_view", pagePath: path });

    const feature = FEATURE_PAGES[path];
    if (feature) {
      post({ eventType: "feature_interaction", pagePath: path, detail: feature });
    }
  }, [location.pathname, token, isAdmin]);

  // Track outbound link clicks (delegated).
  useEffect(() => {
    if (!token || isAdmin) return;

    const handler = (e) => {
      const anchor = e.target.closest("a[href]");
      if (!anchor) return;
      const href = anchor.href;
      if (!isOutboundLink(href)) return;
      api
        .post("/monitoring/track", {
          eventType: "link_click",
          pagePath: window.location.pathname,
          detail: "outbound_link",
        })
        .catch(() => {});
    };

    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [token, isAdmin]);
};

export default useMonitoringTracker;
