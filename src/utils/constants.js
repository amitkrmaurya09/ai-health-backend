// src/utils/constants.js

// HTTP Status Codes
exports.HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    LOCKED: 423,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500
  };
  
  // Error Messages
  exports.ERROR_MESSAGES = {
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_NOT_FOUND: 'User not found',
    EMAIL_EXISTS: 'Email already exists',
    INVALID_TOKEN: 'Invalid token',
    TOKEN_EXPIRED: 'Token expired',
    ACCOUNT_LOCKED: 'Account is locked. Please try again later.',
    OTP_INVALID: 'Invalid or expired OTP',
    OTP_ATTEMPTS_EXCEEDED: 'Too many OTP attempts. Please request a new OTP.',
    VALIDATION_FAILED: 'Validation failed',
    SERVER_ERROR: 'Internal server error',
    UNAUTHORIZED: 'Access denied',
    FORBIDDEN: 'You are not allowed to perform this action'
  };
  
  // Success Messages
  exports.SUCCESS_MESSAGES = {
    REGISTER_SUCCESS: 'User registered successfully',
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    PASSWORD_RESET: 'Password reset successfully',
    PASSWORD_CHANGED: 'Password changed successfully',
    PROFILE_UPDATED: 'Profile updated successfully',
    ACCOUNT_DELETED: 'Account deleted successfully',
    EMAIL_VERIFIED: 'Email verified successfully',
    OTP_SENT: 'OTP sent successfully',
    PREDICTION_CREATED: 'Prediction completed successfully'
  };
  
  // OTP Types
  exports.OTP_TYPES = {
    EMAIL_VERIFICATION: 'email_verification',
    PASSWORD_RESET: 'password_reset',
    LOGIN: 'login'
  };
  
  // User Roles (for future enhancement)
  exports.USER_ROLES = {
    USER: 'user',
    DOCTOR: 'doctor',
    ADMIN: 'admin'
  };
  
  // Prediction Severity
  exports.SEVERITY_LEVELS = {
    MILD: 'mild',
    MODERATE: 'moderate',
    SEVERE: 'severe'
  };
  
  // Email Templates
  exports.EMAIL_TEMPLATES = {
    WELCOME: 'welcome',
    PASSWORD_RESET: 'password_reset',
    EMAIL_VERIFICATION: 'email_verification'
  };