const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

const JWT_SECRET = process.env.JWT_SECRET;

/*
  SIGNUP
*/
exports.signupUser = async (req, res) => {
  try {
    const { name, email, password, phone, phone_aadhar, agree_terms, agree_privacy, agree_monitoring } = req.body;

    if (!name || !email || !phone || !phone_aadhar || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: name, email, phone, Aadhar, password",
      });
    }

    if (!/^\d{10,15}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid mobile number.",
      });
    }

    if (phone_aadhar.length !== 12 || !/^\d+$/.test(phone_aadhar)) {
      return res.status(400).json({
        success: false,
        message: "Aadhar must be a 12-digit number.",
      });
    }

    if (!agree_terms || !agree_privacy || !agree_monitoring) {
      return res.status(400).json({
        success: false,
        message: "Please agree to all terms and permissions.",
      });
    }

    // check if user exists
    const existingUser = await userModel.findUserByEmail(email);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user with consent fields
    await userModel.createUser(
      name,
      email,
      hashedPassword,
      phone,
      phone_aadhar,
      "user",
      agree_terms,
      agree_privacy,
      agree_monitoring
    );

    res.json({
      success: true,
      message: "User created successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Signup Failed",
    });
  }
};

/*
  LOGIN
*/
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    const user = await userModel.findUserByEmail(email);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};
