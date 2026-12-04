const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const adminModel = require("../models/adminModel");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

const JWT_SECRET = process.env.JWT_SECRET;

/*
  ADMIN SIGNUP - creates account in separate admins table
*/
exports.signupAdmin = async (req, res) => {
  try {
    const { name, email, password, adminSecret } = req.body;

    // Verify admin secret for security
    if (adminSecret !== process.env.ADMIN_SIGNUP_SECRET) {
      return res.status(403).json({
        success: false,
        message: "Invalid admin registration secret",
      });
    }

    if (!name || !email || !password || !adminSecret) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: name, email, password, admin secret",
      });
    }

    // check if admin exists
    const existingAdmin = await adminModel.findAdminByEmail(email);

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create admin in separate admins table
    await adminModel.createAdmin(
      name,
      email,
      hashedPassword,
      adminSecret
    );

    res.json({
      success: true,
      message: "Admin account created successfully",
    });
  } catch (error) {
    console.error("Admin signup error:", error);
    res.status(500).json({
      success: false,
      message: "Admin Signup Failed",
    });
  }
};

/*
  ADMIN LOGIN - authenticates against separate admins table
*/
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    const admin = await adminModel.findAdminByEmail(email);

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        role: "admin",
      },
      JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      success: true,
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};
