const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const dbPath = path.resolve(__dirname, "../sambhav.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error(err.message);
  else console.log("SQLite connected for migration");
});

const migrate = () => {
  db.all("PRAGMA table_info(users)", [], (err, columns) => {
    if (err) {
      console.error(err.message);
      return;
    }
    const existing = new Set((columns || []).map(c => c.name));
    if (!existing.has("risk_score")) {
      db.run("ALTER TABLE users ADD COLUMN risk_score INTEGER DEFAULT 0", (err) => {
        if (err) console.error("risk_score migration:", err.message);
        else console.log("Added risk_score column");
      });
    }
    if (!existing.has("risk_level")) {
      db.run("ALTER TABLE users ADD COLUMN risk_level VARCHAR(10) DEFAULT 'low'", (err) => {
        if (err) console.error("risk_level migration:", err.message);
        else console.log("Added risk_level column");
      });
    }
    db.close();
  });
};

migrate();
