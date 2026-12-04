const path = require("path");
const sqlite3 = require("sqlite3").verbose();

// Use persistent disk on Render, local file in development
const isRender = process.env.RENDER === "true";
const dbPath = isRender
  ? path.resolve("/opt/render/project/src/backend/sambhav.db")
  : path.resolve(__dirname, "../sambhav.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("SQLite database connected");
  }
});

/*
  CREATE USERS TABLE
*/
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);
// POLICIES TABLE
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
// CLAIMS TABLE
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

// Add missing consent/phone columns to users table if not exists
const ensureUsersColumns = () => {
  db.all("PRAGMA table_info(users)", [], (err, columns) => {
    if (err) {
      console.error("Failed to inspect users schema:", err.message);
      return;
    }

    const existing = new Set((columns || []).map((column) => column.name));
    const migrations = [];

    if (!existing.has("phone")) {
      migrations.push("ALTER TABLE users ADD COLUMN phone TEXT DEFAULT NULL");
    }
    if (!existing.has("phone_aadhar")) {
      migrations.push("ALTER TABLE users ADD COLUMN phone_aadhar TEXT");
    }
    if (!existing.has("aadhar_number")) {
      migrations.push("ALTER TABLE users ADD COLUMN aadhar_number TEXT");
    }
    if (!existing.has("address_line1")) {
      migrations.push("ALTER TABLE users ADD COLUMN address_line1 TEXT");
    }
    if (!existing.has("address_line2")) {
      migrations.push("ALTER TABLE users ADD COLUMN address_line2 TEXT");
    }
    if (!existing.has("state")) {
      migrations.push("ALTER TABLE users ADD COLUMN state TEXT");
    }
    if (!existing.has("city")) {
      migrations.push("ALTER TABLE users ADD COLUMN city TEXT");
    }
    if (!existing.has("pin_code")) {
      migrations.push("ALTER TABLE users ADD COLUMN pin_code TEXT");
    }
    if (!existing.has("payment_method")) {
      migrations.push("ALTER TABLE users ADD COLUMN payment_method TEXT");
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
          console.error("Users migration failed:", migrationErr.message);
        } else {
          console.log("Users migration applied:", sql);
        }
      });
    });
  });
};

ensureUsersColumns();

const ensureClaimsColumns = () => {
  db.all("PRAGMA table_info(claims)", [], (err, columns) => {
    if (err) {
      console.error("Failed to inspect claims schema:", err.message);
      return;
    }

    const existing = new Set((columns || []).map((column) => column.name));
    const migrations = [];

    if (!existing.has("reviewed_by")) {
      migrations.push("ALTER TABLE claims ADD COLUMN reviewed_by INTEGER");
    }
    if (!existing.has("reviewed_at")) {
      migrations.push("ALTER TABLE claims ADD COLUMN reviewed_at TEXT");
    }
    if (!existing.has("admin_note")) {
      migrations.push("ALTER TABLE claims ADD COLUMN admin_note TEXT");
    }
    if (!existing.has("background_check")) {
      migrations.push("ALTER TABLE claims ADD COLUMN background_check INTEGER DEFAULT 0");
    }
    if (!existing.has("background_check_at")) {
      migrations.push("ALTER TABLE claims ADD COLUMN background_check_at TEXT");
    }

    migrations.forEach((sql) => {
      db.run(sql, (migrationErr) => {
        if (migrationErr) {
          console.error("Claims migration failed:", migrationErr.message);
        }
      });
    });
  });
};

ensureClaimsColumns();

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
// DBS
db.run(`
CREATE TABLE IF NOT EXISTS dbs_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  score INTEGER,
  ai_analysis TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);
// ADMINS TABLE - separate from users
db.run(`
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);
// Add ai_analysis column to dbs_scores if not exists (migration for existing databases)
db.all("PRAGMA table_info(dbs_scores)", [], (err, columns) => {
  if (err) {
    console.error("Failed to inspect dbs_scores schema:", err.message);
    return;
  }
  const existing = new Set((columns || []).map((c) => c.name));
  if (!existing.has("ai_analysis")) {
    db.run("ALTER TABLE dbs_scores ADD COLUMN ai_analysis TEXT", (mErr) => {
      if (mErr) console.error("dbs_scores ai_analysis migration failed:", mErr.message);
      else console.log("dbs_scores ai_analysis column added");
    });
  }
});
// RECEIPT TABLE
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

// MONITORING EVENTS TABLE - consent-gated in-app activity log
db.run(`
CREATE TABLE IF NOT EXISTS monitoring_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  page_path TEXT,
  detail TEXT,
  source TEXT DEFAULT 'in_app',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);
db.run(`CREATE INDEX IF NOT EXISTS idx_monitoring_events_user ON monitoring_events (user_id, created_at)`);

// Add risk columns to users table if not exists
db.all("PRAGMA table_info(users)", [], (err, columns) => {
  if (err) {
    console.error("Failed to inspect users schema:", err.message);
    return;
  }

  const existing = new Set((columns || []).map((column) => column.name));
  const migrations = [];

  if (!existing.has("risk_score")) {
    migrations.push("ALTER TABLE users ADD COLUMN risk_score INTEGER DEFAULT 0");
  }
  if (!existing.has("risk_level")) {
    migrations.push("ALTER TABLE users ADD COLUMN risk_level VARCHAR(10) DEFAULT 'low'");
  }

  migrations.forEach((sql) => {
    db.run(sql, (migrationErr) => {
      if (migrationErr) {
        console.error("Users migration failed:", migrationErr.message);
      } else {
        console.log("Users migration applied:", sql);
      }
    });
  });
});

module.exports = db;
