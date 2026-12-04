const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

/*
  SQLite setup.

  On Render a persistent disk is mounted at /opt/render/project/src/backend,
  so the DB is stored there to survive deploys. In development the DB lives
  next to the backend folder. The path can also be overridden explicitly via
  SQLITE_DB_PATH (useful for tests and for debugging disk-mount issues).
*/

const RENDER_DB_PATH = "/opt/render/project/src/backend/sambhav.db";
const LOCAL_DB_PATH = path.resolve(__dirname, "../sambhav.db");

const resolveDbPath = () => {
  if (process.env.SQLITE_DB_PATH) return path.resolve(process.env.SQLITE_DB_PATH);
  if (process.env.RENDER === "true") return RENDER_DB_PATH;
  return LOCAL_DB_PATH;
};

let dbPath = resolveDbPath();
let dirEnsured = false;

const canUsePath = (candidate) => {
  try {
    const dir = path.dirname(candidate);
    fs.mkdirSync(dir, { recursive: true });
    // Verify the directory is actually writable — on Render a disk mount can
    // exist but not be ready/permissioned yet, which previously caused every
    // CREATE TABLE to fail silently and crash the server on first query.
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
};

if (!canUsePath(dbPath)) {
  const fallback = path.join("/tmp", "sambhav.db");
  console.error(
    `Database path not writable: ${dbPath}. Falling back to ${fallback} ` +
      `(data will not persist across deploys until the disk path is fixed).`,
  );
  dbPath = fallback;
  canUsePath(dbPath); // ensure /tmp/sambhav.db parent is ready
}

dirEnsured = true; // canUsePath already created the directory

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log(`SQLite database connected at ${dbPath}`);
  }
});

/*
  Promise that resolves once schema initialization completes.

  db.serialize() queues the CREATE TABLE statements but they run
  asynchronously. Without waiting here, the server can start accepting
  requests before tables exist — the exact race that crashes on Render.
  Any consumer can `await schemaReady` before issuing queries.
*/
let schemaResolve;
const schemaReady = new Promise((resolve) => {
  schemaResolve = resolve;
});

// Report (don't swallow) any schema statement failure. A silent failure here
// is what caused "no such table: monitoring_events" crashes on Render.
const runSchema = (sql, label) => {
  db.run(sql, (err) => {
    if (err) {
      console.error(`Schema init failed [${label}]:`, err.message);
    }
  });
};

/*
  Schema initialization.

  db.serialize() guarantees every statement below runs in order on the same
  connection, so tables exist before any route/model query executes.
  All tables used anywhere in the codebase are created here, so a completely
  fresh database (no existing tables) boots cleanly.
*/
db.serialize(() => {
  runSchema(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "users");

  runSchema(`
    CREATE TABLE IF NOT EXISTS policies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      plan_name TEXT NOT NULL,
      start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      end_date DATETIME,
      status TEXT DEFAULT 'active'
    )
  `, "policies");

  runSchema(`
    CREATE TABLE IF NOT EXISTS claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      policy_id INTEGER,
      user_id INTEGER,
      incident_type TEXT,
      description TEXT,
      amount REAL,
      claim_category TEXT,
      status TEXT DEFAULT 'submitted',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "claims");

  runSchema(`
    CREATE TABLE IF NOT EXISTS claim_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      claim_id INTEGER NOT NULL,
      previous_status TEXT,
      new_status TEXT,
      changed_by INTEGER,
      changed_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `, "claim_status_history");

  runSchema(`
    CREATE TABLE IF NOT EXISTS dbs_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      score INTEGER,
      ai_analysis TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "dbs_scores");

  runSchema(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "admins");

  runSchema(`
    CREATE TABLE IF NOT EXISTS receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_number TEXT UNIQUE,
      user_id INTEGER,
      policy_id INTEGER,
      plan_name TEXT,
      premium_amount INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "receipts");

  // MONITORING EVENTS TABLE - consent-gated in-app activity log
  runSchema(`
    CREATE TABLE IF NOT EXISTS monitoring_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      page_path TEXT,
      detail TEXT,
      source TEXT DEFAULT 'in_app',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "monitoring_events");

  runSchema(
    `CREATE INDEX IF NOT EXISTS idx_monitoring_events_user ON monitoring_events (user_id, created_at)`,
    "idx_monitoring_events_user",
  );

  // USER EVENTS - AI behavior analysis event log (previously only in backend/db.js)
  runSchema(`
    CREATE TABLE IF NOT EXISTS user_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      details TEXT,
      ip TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, "user_events");

  // Resolve once all schema statements above have run, so consumers can
  // `await schemaReady` before issuing queries against the tables.
  db.run("SELECT 1", () => schemaResolve());
});

/*
  Column migrations for databases created before these columns existed.
  Each runs only when the column is missing, so they are safe on every boot.
*/
const ensureColumns = (table, migrations) => {
  db.all(`PRAGMA table_info(${table})`, [], (err, columns) => {
    if (err) {
      console.error(`Failed to inspect ${table} schema:`, err.message);
      return;
    }

    const existing = new Set((columns || []).map((column) => column.name));
    migrations.forEach(([column, sql]) => {
      if (!existing.has(column)) {
        db.run(sql, (migrationErr) => {
          if (migrationErr) {
            console.error(`${table} migration failed:`, migrationErr.message);
          } else {
            console.log(`${table} migration applied: ${sql}`);
          }
        });
      }
    });
  });
};

ensureColumns("users", [
  ["phone", "ALTER TABLE users ADD COLUMN phone TEXT DEFAULT NULL"],
  ["phone_aadhar", "ALTER TABLE users ADD COLUMN phone_aadhar TEXT"],
  ["aadhar_number", "ALTER TABLE users ADD COLUMN aadhar_number TEXT"],
  ["address_line1", "ALTER TABLE users ADD COLUMN address_line1 TEXT"],
  ["address_line2", "ALTER TABLE users ADD COLUMN address_line2 TEXT"],
  ["state", "ALTER TABLE users ADD COLUMN state TEXT"],
  ["city", "ALTER TABLE users ADD COLUMN city TEXT"],
  ["pin_code", "ALTER TABLE users ADD COLUMN pin_code TEXT"],
  ["payment_method", "ALTER TABLE users ADD COLUMN payment_method TEXT"],
  ["agree_terms", "ALTER TABLE users ADD COLUMN agree_terms INTEGER DEFAULT 0"],
  ["agree_privacy", "ALTER TABLE users ADD COLUMN agree_privacy INTEGER DEFAULT 0"],
  ["agree_monitoring", "ALTER TABLE users ADD COLUMN agree_monitoring INTEGER DEFAULT 0"],
  ["risk_score", "ALTER TABLE users ADD COLUMN risk_score INTEGER DEFAULT 0"],
  ["risk_level", "ALTER TABLE users ADD COLUMN risk_level VARCHAR(10) DEFAULT 'low'"],
]);

ensureColumns("claims", [
  ["reviewed_by", "ALTER TABLE claims ADD COLUMN reviewed_by INTEGER"],
  ["reviewed_at", "ALTER TABLE claims ADD COLUMN reviewed_at TEXT"],
  ["admin_note", "ALTER TABLE claims ADD COLUMN admin_note TEXT"],
  ["background_check", "ALTER TABLE claims ADD COLUMN background_check INTEGER DEFAULT 0"],
  ["background_check_at", "ALTER TABLE claims ADD COLUMN background_check_at TEXT"],
]);

module.exports = db;
module.exports.schemaReady = schemaReady;
