/**
 * OTP (One-Time Password) Utilities
 * 
 * Generate, store, and verify OTPs for email verification and login
 */

import prisma from '../config/database';
import { config } from '../config/env';
import { UserType } from 'placement-system-shared';
import log from '../config/logger';

/**
 * Generate a random 6-digit OTP
 * @returns 6-digit OTP as string
 */
export function generateOTP(): string {
  // Generate random 6-digit number
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
}

/**
 * Save OTP to database with expiry
 * @param userId - User ID
 * @param userType - User type (STUDENT, RECRUITER, etc.)
 * @param otp - OTP to save
 */
export async function saveOTP(
  userId: string,
  userType: UserType,
  otp: string
): Promise<void> {
  try {
    // Delete any existing OTPs for this user
    await prisma.oTP.deleteMany({
      where: {
        user_id: userId,
        user_type: userType,
      },
    });

    // Calculate expiry time
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + config.otp.expiryMinutes);

    // Create new OTP
    await prisma.oTP.create({
      data: {
        user_id: userId,
        user_type: userType,
        otp,
        expires_at: expiresAt,
        is_used: false,
      },
    });

    log.info(`OTP saved for user ${userId} (${userType}), expires at ${expiresAt.toISOString()}`);
  } catch (error: any) {
    log.error('Error saving OTP:', { error: error.message, userId, userType });
    throw new Error('Failed to save OTP');
  }
}

/**
 * Verify OTP for a user
 * @param userId - User ID
 * @param userType - User type
 * @param otp - OTP to verify
 * @returns True if OTP is valid and not expired
 */
export async function verifyOTP(
  userId: string,
  userType: UserType,
  otp: string
): Promise<boolean> {
  try {
    // Find OTP
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        user_id: userId,
        user_type: userType,
        otp,
        is_used: false,
      },
    });

    if (!otpRecord) {
      log.warn(`OTP verification failed: OTP not found for user ${userId}`);
      return false;
    }

    // Check if expired
    if (new Date() > otpRecord.expires_at) {
      log.warn(`OTP verification failed: OTP expired for user ${userId}`);
      // Delete expired OTP
      await prisma.oTP.delete({ where: { id: otpRecord.id } });
      return false;
    }

    // Mark OTP as used
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { is_used: true },
    });

    log.info(`OTP verified successfully for user ${userId}`);
    return true;
  } catch (error: any) {
    log.error('Error verifying OTP:', { error: error.message, userId, userType });
    return false;
  }
}

/**
 * Delete OTP for a user
 * @param userId - User ID
 * @param userType - User type
 */
export async function deleteOTP(userId: string, userType: UserType): Promise<void> {
  try {
    await prisma.oTP.deleteMany({
      where: {
        user_id: userId,
        user_type: userType,
      },
    });
    log.info(`OTP deleted for user ${userId} (${userType})`);
  } catch (error: any) {
    log.error('Error deleting OTP:', { error: error.message, userId, userType });
  }
}

/**
 * Clean up expired OTPs from database
 * Should be run periodically (e.g., via cron job)
 */
export async function cleanupExpiredOTPs(): Promise<void> {
  try {
    const result = await prisma.oTP.deleteMany({
      where: {
        expires_at: {
          lt: new Date(),
        },
      },
    });
    log.info(`Cleaned up ${result.count} expired OTPs`);
  } catch (error: any) {
    log.error('Error cleaning up expired OTPs:', { error: error.message });
  }
}

/**
 * Check if user has a valid OTP
 * @param userId - User ID
 * @param userType - User type
 * @returns True if user has a valid, non-expired OTP
 */
export async function hasValidOTP(userId: string, userType: UserType): Promise<boolean> {
  try {
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        user_id: userId,
        user_type: userType,
        is_used: false,
        expires_at: {
          gt: new Date(),
        },
      },
    });
    return !!otpRecord;
  } catch (error: any) {
    log.error('Error checking for valid OTP:', { error: error.message, userId, userType });
    return false;
  }
}
