const express = require('express');
const router = express.Router();

// Validators + middlewares
const {
  validateRegistration,
  validateLogin,
  validateEmail,
  validateOTP,
  validatePasswordReset,
  handleValidationErrors
} = require('../middleware/validation');

const { protect } = require('../middleware/auth');

// Controllers
const authController = require('../controllers/authController');

// Public routes
router.post('/register', validateRegistration, handleValidationErrors, authController.register);
router.post('/login', validateLogin, handleValidationErrors, authController.login);
router.post('/forgot-password', validateEmail, handleValidationErrors, authController.forgotPassword);
router.post('/verify-otp', validateOTP, handleValidationErrors, authController.verifyOTP);
router.post('/reset-password', validatePasswordReset, handleValidationErrors, authController.resetPassword);
router.post('/refresh-token', authController.refreshToken);

// Protected routes
router.post('/logout', protect, authController.logout);
router.post('/logout-all', protect, authController.logoutAll);

module.exports = router;   // ✔ CORRECT
