const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');
const userController = require('../controllers/userController');

// Validate update profile
const validateProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('avatar')
    .optional()
    .isURL()
    .withMessage('Avatar must be a valid URL'),

  handleValidationErrors
];

// Validate change password
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),

  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, number'),

  handleValidationErrors
];

// ❗ FIXED — must be a function, NOT {protect}
router.use(protect);

// Routes
router.get('/profile', userController.getProfile);
router.put('/profile', validateProfileUpdate, userController.updateProfile);
router.delete('/account', userController.deleteAccount);
router.post('/change-password', validatePasswordChange, userController.changePassword);
router.get('/stats', userController.getStats);

module.exports = router;   // ✔ CORRECT
