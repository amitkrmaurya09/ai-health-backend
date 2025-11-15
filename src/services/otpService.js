// src/services/otpService.js
const crypto = require('crypto');
const OTP = require('../models/OTP');
const emailService = require('./emailService');

class OTPService {
  // Generate a random OTP
  generateOTP(length = 6) {
    const digits = '0123456789';
    let OTP = '';
    for (let i = 0; i < length; i++) {
      OTP += digits[Math.floor(Math.random() * 10)];
    }
    return OTP;
  }

  // Create and send OTP
  async createAndSendOTP(email, type = 'password_reset') {
    try {
      // Delete any existing OTP for this email and type
      await OTP.deleteMany({ email, type });

      // Generate new OTP
      const otp = this.generateOTP(parseInt(process.env.OTP_LENGTH) || 6);

      // Save OTP to database
      await OTP.create({
        email,
        otp,
        type,
        expiresAt: new Date(Date.now() + parseInt(process.env.OTP_EXPIRE_MINUTES) * 60 * 1000)
      });

      // Send OTP via email
      await emailService.sendOTP(email, otp, type);

      return {
        success: true,
        message: 'OTP sent successfully'
      };
    } catch (error) {
      console.error('OTP creation error:', error);
      throw new Error('Failed to send OTP');
    }
  }

  // Verify OTP
  async verifyOTP(email, otp, type = 'password_reset') {
    try {
      // Find OTP in database
      const otpRecord = await OTP.findOne({
        email,
        otp,
        type,
        isUsed: false,
        expiresAt: { $gt: new Date() }
      });

      if (!otpRecord) {
        throw new Error('Invalid or expired OTP');
      }

      // Check attempts
      if (otpRecord.attempts >= 3) {
        await OTP.deleteOne({ _id: otpRecord._id });
        throw new Error('Too many attempts. Please request a new OTP.');
      }

      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();

      return otpRecord;
    } catch (error) {
      throw error;
    }
  }

  // Mark OTP as used
  async markOTPAsUsed(otpId) {
    await OTP.findByIdAndUpdate(otpId, { isUsed: true });
  }

  // Clean expired OTPs
  async cleanExpiredOTPs() {
    const result = await OTP.deleteMany({
      expiresAt: { $lt: new Date() }
    });
    console.log(`Cleaned ${result.deletedCount} expired OTPs`);
  }
}

module.exports = new OTPService();