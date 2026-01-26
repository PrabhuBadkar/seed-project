/**
 * Authentication Routes
 * 
 * Define authentication endpoints
 */

import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { registerRecruiter } from '../controllers/recruiter.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rate-limit.middleware';
import {
  validate,
  studentRegistrationSchema,
  verifyEmailSchema,
  loginSchema,
  verifyLoginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  verifyResetOTPSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from '../validators/auth.validator';

const router = Router();

// Apply rate limiting to all auth routes
router.use(authRateLimiter);

/**
 * Student Authentication Routes
 */

// POST /api/v1/auth/student/register - Register new student
router.post(
  '/student/register',
  validate(studentRegistrationSchema),
  authController.studentRegister
);

// POST /api/v1/auth/student/verify-email - Verify email with OTP
router.post(
  '/student/verify-email',
  validate(verifyEmailSchema),
  authController.verifyEmail
);

// POST /api/v1/auth/student/login - Login (send OTP)
router.post(
  '/student/login',
  validate(loginSchema),
  authController.studentLogin
);

// POST /api/v1/auth/student/verify-login - Verify login OTP and get tokens
router.post(
  '/student/verify-login',
  validate(verifyLoginSchema),
  authController.verifyLogin
);

/**
 * Recruiter Authentication Routes
 */

// POST /api/v1/auth/recruiter/register - Register new recruiter
router.post(
  '/recruiter/register',
  registerRecruiter
);

/**
 * Token Management Routes
 */

// POST /api/v1/auth/refresh - Refresh access token
router.post(
  '/refresh',
  validate(refreshTokenSchema),
  authController.refreshToken
);

// POST /api/v1/auth/logout - Logout (requires authentication)
router.post(
  '/logout',
  authenticate,
  authController.logout
);

/**
 * Password Management Routes
 */

// POST /api/v1/auth/forgot-password - Send password reset OTP
router.post(
  '/forgot-password',
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

// POST /api/v1/auth/verify-reset-otp - Verify reset OTP
router.post(
  '/verify-reset-otp',
  validate(verifyResetOTPSchema),
  authController.verifyResetOTP
);

// POST /api/v1/auth/reset-password - Reset password with OTP
router.post(
  '/reset-password',
  validate(resetPasswordSchema),
  authController.resetPassword
);

// PUT /api/v1/auth/change-password - Change password (requires authentication)
router.put(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;
