const db = require("../config/db");

const isValidEventType = (event) =>
  ["page_view", "route_change", "feature_interaction", "link_click", "session_active"].includes(event);

// Monitoring is a non-critical feature. If the monitoring_events table is
// missing (e.g. schema init failed on a misconfigured disk), degrade
// gracefully instead of crashing the request — tracking is best-effort and
// summaries just report zero events.
const isMissingTable = (err) => err && /no such table/i.test(err.message || "");

const trackEvent = (userId, eventType, detail = null, pagePath = null, source = "in_app") => {
  if (!Number.isInteger(userId) || userId <= 0) return Promise.reject(new Error("Invalid user id"));
  if (!isValidEventType(eventType)) return Promise.reject(new Error("Invalid event type"));
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO monitoring_events (user_id, event_type, detail, page_path, source) VALUES (?, ?, ?, ?, ?)`,
      [userId, eventType, detail || null, pagePath || null, source],
      (err) => {
        if (isMissingTable(err)) {
          console.warn("monitoring_events table missing — event not recorded:", eventType);
          resolve(false); // non-fatal: monitoring is best-effort
        } else if (err) reject(err);
        else resolve(true);
      },
    );
  });
};

const getEventsByUser = (userId, limit = 1000) => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT event_type, page_path, detail, source, created_at
       FROM monitoring_events WHERE user_id = ?
       ORDER BY created_at DESC LIMIT ?`,
      [userId, limit],
      (err, rows) => {
        if (isMissingTable(err)) {
          console.warn("monitoring_events table missing — returning no events for user", userId);
          resolve([]);
        } else if (err) reject(err);
        else resolve(rows || []);
      },
    );
  });
};

const getConsentByUser = (userId) => {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT agree_monitoring FROM users WHERE id = ?`,
      [userId],
      (err, row) => {
        if (err) reject(err);
        else resolve(row ? Number(row.agree_monitoring) === 1 : false);
      },
    );
  });
};

const getConsentUserIds = () => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id FROM users WHERE agree_monitoring = 1`,
      [],
      (err, rows) => {
        if (err) reject(err);
        else resolve((rows || []).map((r) => r.id));
      },
    );
  });
};

module.exports = { trackEvent, getEventsByUser, getConsentByUser, getConsentUserIds };
