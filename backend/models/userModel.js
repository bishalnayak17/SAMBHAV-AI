const db = require("../config/db");

/*
  CREATE USER
*/
const createUser = (
  name,
  email,
  passwordHash,
  phone = null,
  phoneAadhar = null,
  role = "user",
  agreeTerms = false,
  agreePrivacy = false,
  agreeMonitoring = false
) => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO users (name, email, password_hash, role, phone, phone_aadhar, aadhar_number, agree_terms, agree_privacy, agree_monitoring)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      query,
      [name, email, passwordHash, role, phone, phoneAadhar, phoneAadhar, agreeTerms ? 1 : 0, agreePrivacy ? 1 : 0, agreeMonitoring ? 1 : 0],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            name,
            email,
            phone,
            role,
            agree_terms: agreeTerms,
            agree_privacy: agreePrivacy,
            agree_monitoring: agreeMonitoring,
          });
        }
      }
    );
  });
};

/*
  FIND USER BY EMAIL
*/
const findUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT * FROM users WHERE email = ?
    `;

    db.get(query, [email], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

/*
  FIND USER BY ID
*/
const findUserById = (id) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT id, name, email, role, risk_score, risk_level, agree_monitoring, created_at
      FROM users
      WHERE id = ?
    `;

    db.get(query, [id], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
