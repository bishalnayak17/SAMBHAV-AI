const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.resolve(__dirname, "../sambhav.db");

// ------------------------------------------------------------------
// 1️⃣  Open the DB
// ------------------------------------------------------------------
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("✅ SQLite database connected");
  }
});

// ------------------------------------------------------------------
// 2️⃣  CREATE / MIGRATE tables (run once on first start)
// ------------------------------------------------------------------
db.serialize(() => {
  // ---- Users (already exists) -------------------------------------------------
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      risk_score INTEGER DEFAULT 0,
      risk_level VARCHAR(10) DEFAULT 'low'
    )
  `);

  // ---- Policies ------------------------------------------------------------
  db.run(`
    CREATE TABLE IF NOT EXISTS policies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      plan_name TEXT NOT NULL,
      start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      end_date DATETIME,
      status TEXT DEFAULT 'active'
    )
  `);

  // ---- Claims ------------------------------------------------------------
  db.run(`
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
  `);

  // ---- Claim status history (for audit) -----------------------------------
  db.run(`
    CREATE TABLE IF NOT EXISTS claim_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      claim_id INTEGER NOT NULL,
      previous_status TEXT,
      new_status TEXT,
      changed_by INTEGER,
      changed_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---- DBS scores ---------------------------------------------------------
  db.run(`
    CREATE TABLE IF NOT EXISTS dbs_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      score INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---- ADD MISSING COLUMNS IF THEY DON'T EXIST (migration) ---------------
  db.all("PRAGMA table_info(users)", [], (err, columns) => {
    if (err) {
      console.error("Failed to inspect users schema:", err.message);
      return;
    }
    const existing = new Set(columns.map((c) => c.name));
    const migrations = [];

    if (!existing.has("phone")) {
      migrations.push("ALTER TABLE users ADD COLUMN phone TEXT DEFAULT NULL");
    }
    if (!existing.has("agree_terms")) {
      migrations.push("ALTER TABLE users ADD COLUMN agree_terms INTEGER DEFAULT 0");
    }
    if (!existing.has("agree_privacy")) {
      migrations.push("ALTER TABLE users ADD COLUMN agree_privacy INTEGER DEFAULT 0");
    }
    if (!existing.has("agree_monitoring")) {
      migrations.push("ALTER TABLE users ADD COLUMN agree_monitoring INTEGER DEFAULT 0");
    }

    migrations.forEach((sql) => {
      db.run(sql, (migrationErr) => {
        if (migrationErr) {
          console.error("Users column migration failed:", migrationErr.message);
        } else {
          console.log("✅ Users column migration applied:", sql);
        }
      });
    });
  });

  // ---- USER EVENTS (the new piece for AI behavior analysis) --------------
  db.run(`
    CREATE TABLE IF NOT EXISTS user_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,          -- e.g. "login_failed", "claim_submitted", "risk_analysis_requested"
      details TEXT,                     -- JSON string (optional)
      ip TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---- Receipts ---------------------------------------------------------
  db.run(`
    CREATE TABLE IF NOT EXISTS receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_number TEXT UNIQUE,
      user_id INTEGER,
      policy_id INTEGER,
      plan_name TEXT,
      premium_amount INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ----------------------------------------------------------------------
  // 3️⃣  Ensure risk columns on users exist (migration if they were added later)
  // ----------------------------------------------------------------------
  db.all("PRAGMA table_info(users)", [], (err, columns) => {
    if (err) {
      console.error("Failed to inspect users schema:", err.message);
      return;
    }
    const existing = new Set(columns.map(c => c.name));
    const migrations = [];

    if (!existing.has("risk_score")) {
      migrations.push("ALTER TABLE users ADD COLUMN risk_score INTEGER DEFAULT 0");
    }
    if (!existing.has("risk_level")) {
      migrations.push("ALTER TABLE users ADD COLUMN risk_level VARCHAR(10) DEFAULT 'low'");
    }

    migrations.forEach(sql => {
      db.run(sql, (migrationErr) => {
        if (migrationErr) {
          console.error("Users migration failed:", migrationErr.message);
        } else {
          console.log("✅ Users migration applied:", migrations.join("; "));
        }
      });
    });
  });
});

module.exports = db;
