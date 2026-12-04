const db = require("../config/db");
const bcrypt = require("bcrypt");

/*
  CREATE ADMIN - separate from users table
*/
const createAdmin = (
  name,
  email,
  passwordHash,
  adminSecret
) => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO admins (name, email, password_hash)
      VALUES (?, ?, ?)
    `;

    db.run(
      query,
      [name, email, passwordHash],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            name,
            email,
          });
        }
      }
    );
  });
};

/*
  FIND ADMIN BY EMAIL
*/
const findAdminByEmail = (email) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT * FROM admins WHERE email = ?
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
  FIND ADMIN BY ID
*/
const findAdminById = (id) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT id, name, email, created_at
      FROM admins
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
  createAdmin,
  findAdminByEmail,
  findAdminById,
};
