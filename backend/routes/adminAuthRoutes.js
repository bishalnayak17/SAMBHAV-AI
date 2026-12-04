const express = require('express');
const router = express.Router();
const adminAuthController = require('../controllers/adminAuthController');

// Admin signup - assigns 'admin' role (requires admin secret)
router.post('/signup', adminAuthController.signupAdmin);

// Admin login
router.post('/login', adminAuthController.loginAdmin);

module.exports = router;