/**
 * Email Service
 * 
 * Send emails using Nodemailer
 */

import nodemailer from 'nodemailer';
import { config, isDevelopment } from '../config/env';
import log from '../config/logger';

/**
 * Create email transporter
 */
function createTransporter() {
  if (isDevelopment) {
    // Development mode: Log to console or use Mailtrap
    if (config.email.user && config.email.pass) {
      // Use Mailtrap if configured
      return nodemailer.createTransport({
        host: config.email.host,
        port: config.email.port,
        secure: config.email.secure,
        auth: {
          user: config.email.user,
          pass: config.email.pass,
        },
      });
    } else {
      // No SMTP configured, use console logging
      return null;
    }
  } else {
    // Production mode: Use real SMTP
    return nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }
}

/**
 * Send OTP email
 * @param email - Recipient email
 * @param otp - OTP code
 * @param name - Recipient name
 */
export async function sendOTPEmail(
  email: string,
  otp: string,
  name: string
): Promise<void> {
  const subject = 'Your OTP for College Placement System';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
        .otp-box { background: white; border: 2px solid #4F46E5; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px; }
        .otp-code { font-size: 32px; font-weight: bold; color: #4F46E5; letter-spacing: 5px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        .warning { background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 10px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>College Placement System</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Your One-Time Password (OTP) for verification is:</p>
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
          </div>
          <p>This OTP will expire in <strong>10 minutes</strong>.</p>
          <div class="warning">
            <strong>⚠️ Security Notice:</strong> Never share this OTP with anyone. Our team will never ask for your OTP.
          </div>
          <p>If you didn't request this OTP, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} College Placement System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(email, subject, html);
}

/**
 * Send verification success email
 * @param email - Recipient email
 * @param name - Recipient name
 */
export async function sendVerificationSuccessEmail(
  email: string,
  name: string
): Promise<void> {
  const subject = 'Email Verified Successfully';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10B981; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
        .success-icon { font-size: 48px; text-align: center; margin: 20px 0; }
        .button { display: inline-block; background: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Email Verified!</h1>
        </div>
        <div class="content">
          <div class="success-icon">✅</div>
          <h2>Congratulations ${name}!</h2>
          <p>Your email has been successfully verified. You can now access all features of the College Placement System.</p>
          <h3>Next Steps:</h3>
          <ul>
            <li>Complete your profile to increase visibility</li>
            <li>Upload your resume and documents</li>
            <li>Browse available job opportunities</li>
            <li>Apply to jobs that match your skills</li>
          </ul>
          <p>If you have any questions, feel free to contact our support team.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} College Placement System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(email, subject, html);
}

/**
 * Send password reset email
 * @param email - Recipient email
 * @param otp - Reset OTP
 * @param name - Recipient name
 */
export async function sendPasswordResetEmail(
  email: string,
  otp: string,
  name: string
): Promise<void> {
  const subject = 'Password Reset Request';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #EF4444; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
        .otp-box { background: white; border: 2px solid #EF4444; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px; }
        .otp-code { font-size: 32px; font-weight: bold; color: #EF4444; letter-spacing: 5px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        .warning { background: #FEE2E2; border-left: 4px solid #EF4444; padding: 10px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset Request</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>We received a request to reset your password. Use the OTP below to proceed:</p>
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
          </div>
          <p>This OTP will expire in <strong>10 minutes</strong>.</p>
          <div class="warning">
            <strong>⚠️ Security Alert:</strong> If you didn't request a password reset, please ignore this email and ensure your account is secure.
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} College Placement System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(email, subject, html);
}

/**
 * Send generic notification email
 * @param email - Recipient email
 * @param subject - Email subject
 * @param message - Email message (HTML)
 */
export async function sendNotificationEmail(
  email: string,
  subject: string,
  message: string
): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>College Placement System</h1>
        </div>
        <div class="content">
          ${message}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} College Placement System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(email, subject, html);
}

/**
 * Internal function to send email
 */
async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  try {
    const transporter = createTransporter();

    if (!transporter) {
      // Development mode without SMTP: Log to console
      log.info('📧 Email (Console Mode):', {
        to,
        subject,
        preview: html.substring(0, 100) + '...',
      });
      console.log('\n' + '='.repeat(80));
      console.log('📧 EMAIL SENT (Development Mode - Console)');
      console.log('='.repeat(80));
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log('='.repeat(80));
      console.log(html);
      console.log('='.repeat(80) + '\n');
      return;
    }

    // Send email via SMTP
    const info = await transporter.sendMail({
      from: `"College Placement System" <${config.email.from}>`,
      to,
      subject,
      html,
    });

    log.info('Email sent successfully:', {
      to,
      subject,
      messageId: info.messageId,
    });
  } catch (error: any) {
    log.error('Failed to send email:', {
      error: error.message,
      to,
      subject,
    });
    // Don't throw error - email failure shouldn't break the flow
  }
}
