const db = require("../config/db");

async function updateRiskInDb(userId, { risk_score, risk_level }) {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE users SET risk_score = ?, risk_level = ? WHERE id = ?`,
      [risk_score, risk_level, userId],
      function (err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      }
    );
  });
}

module.exports = { updateRiskInDb };
