const db = require("../config/db");

exports.saveScore = (userId, score, aiAnalysis) => {
  return new Promise((resolve, reject) => {
    const aiJson = aiAnalysis ? JSON.stringify(aiAnalysis) : null;
    db.run(
      "INSERT INTO dbs_scores (user_id, score, ai_analysis) VALUES (?, ?, ?)",
      [userId, score, aiJson],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      },
    );
  });
};

exports.getLatestScore = (userId) => {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM dbs_scores
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId],
      (err, row) => {
        if (err) reject(err);
        else resolve(row);
      },
    );
  });
};

exports.getScoresHistory = (userId) => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id, user_id, score, created_at, ai_analysis FROM dbs_scores
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      },
    );
  });
};
