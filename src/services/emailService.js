// src/services/emailService.js
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: false, // true for port 465
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendEmail(options) {
    try {
      const mailOptions = {
        from: `"Disease Prediction System" <${process.env.EMAIL_FROM}>`,
        to: options.to,
        subject: options.subject,
        html: options.html
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Email sending failed:', error.message);
      throw error;
    }
  }

  async sendOTP(email, otp, type = 'password_reset') {
    const templates = {
      password_reset: {
        subject: 'Password Reset OTP - Disease Prediction System',
        html: this.getPasswordResetTemplate(email, otp)
      },
      email_verification: {
        subject: 'Email Verification OTP - Disease Prediction System',
        html: this.getEmailVerificationTemplate(email, otp)
      }
    };

    const template = templates[type] || templates.password_reset;

    return this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html
    });
  }

  getPasswordResetTemplate(email, otp) {
    return `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial; line-height: 1.5;">
        <h2>Password Reset Request</h2>
        <p>Here is your OTP:</p>
        <h1 style="color: #4f46e5; text-align:center;">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
      </body>
      </html>
    `;
  }

  getEmailVerificationTemplate(email, otp) {
    return `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial; line-height: 1.5;">
        <h2>Email Verification</h2>
        <p>Your verification OTP is:</p>
        <h1 style="color: #10b981; text-align:center;">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
      </body>
      </html>
    `;
  }
}

module.exports = new EmailService();
