/**
 * Base User Types
 * Common interfaces for all user types
 */

import { UserType, Gender, Category } from '../enums';

/**
 * Base user interface
 */
export interface BaseUser {
  id: string;
  email: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * User authentication payload (JWT)
 */
export interface UserAuthPayload {
  userId: string;
  email: string;
  userType: UserType;
  type: 'access' | 'refresh';
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * OTP verification
 */
export interface OTPVerification {
  email: string;
  otp: string;
}

/**
 * Password reset request
 */
export interface PasswordResetRequest {
  email: string;
}

/**
 * Password reset confirmation
 */
export interface PasswordResetConfirmation {
  email: string;
  otp: string;
  newPassword: string;
}

/**
 * Change password request
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/**
 * Auth tokens response
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Refresh token request
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}
