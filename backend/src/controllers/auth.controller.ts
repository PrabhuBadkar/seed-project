/**
 * Authentication Controller
 * 
 * Handle authentication business logic
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { UserType } from 'placement-system-shared';
import { hashPassword, comparePassword } from '../utils/bcrypt.util';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt.util';
import { generateOTP, saveOTP, verifyOTP, deleteOTP } from '../utils/otp.util';
import { sendOTPEmail, sendVerificationSuccessEmail, sendPasswordResetEmail } from '../services/email.service';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.util';
import log from '../config/logger';

/**
 * Student Registration
 * POST /api/v1/auth/student/register
 */
export async function studentRegister(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { urn, email, password, mobile, first_name, last_name, department_id } = req.body;

    // Check if student already exists
    const existingStudent = await prisma.student.findFirst({
      where: {
        OR: [
          { email },
          { urn },
          { mobile },
        ],
      },
    });

    if (existingStudent) {
      if (existingStudent.email === email) {
        res.status(409).json(
          errorResponse(ErrorCodes.RESOURCE_ALREADY_EXISTS, 'Email already registered')
        );
        return;
      }
      if (existingStudent.urn === urn) {
        res.status(409).json(
          errorResponse(ErrorCodes.RESOURCE_ALREADY_EXISTS, 'URN already registered')
        );
        return;
      }
      if (existingStudent.mobile === mobile) {
        res.status(409).json(
          errorResponse(ErrorCodes.RESOURCE_ALREADY_EXISTS, 'Mobile number already registered')
        );
        return;
      }
    }

    // Check if department exists
    const department = await prisma.department.findUnique({
      where: { id: department_id },
    });

    if (!department) {
      res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Department not found')
      );
      return;
    }

    // Hash password
    const password_hash = await hashPassword(password);

    // Create student
    const student = await prisma.student.create({
      data: {
        urn,
        email,
        password_hash,
        mobile,
        first_name,
        last_name,
        department_id,
        profile_completion: 20.0, // Base completion
      },
    });

    // Generate and save OTP
    const otp = generateOTP();
    await saveOTP(student.id, UserType.STUDENT, otp);

    // Send OTP email
    await sendOTPEmail(email, otp, `${first_name} ${last_name}`);

    log.info('Student registered successfully:', { studentId: student.id, email });

    res.status(201).json(
      successResponse(
        {
          studentId: student.id,
          email: student.email,
          message: 'Registration successful. Please check your email for OTP verification.',
        },
        'Student registered successfully'
      )
    );
  } catch (error: any) {
    log.error('Student registration error:', { error: error.message });
    next(error);
  }
}

/**
 * Verify Email
 * POST /api/v1/auth/student/verify-email
 */
export async function verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp } = req.body;

    // Find student
    const student = await prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Student not found')
      );
      return;
    }

    // Verify OTP
    const isValid = await verifyOTP(student.id, UserType.STUDENT, otp);

    if (!isValid) {
      res.status(400).json(
        errorResponse(ErrorCodes.AUTH_OTP_INVALID, 'Invalid or expired OTP')
      );
      return;
    }

    // Delete OTP after successful verification
    await deleteOTP(student.id, UserType.STUDENT);

    // Send verification success email
    await sendVerificationSuccessEmail(email, `${student.first_name} ${student.last_name}`);

    log.info('Email verified successfully:', { studentId: student.id, email });

    res.status(200).json(
      successResponse(
        { email: student.email },
        'Email verified successfully. You can now login.'
      )
    );
  } catch (error: any) {
    log.error('Email verification error:', { error: error.message });
    next(error);
  }
}

/**
 * Student Login
 * POST /api/v1/auth/student/login
 */
export async function studentLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    // Find student
    const student = await prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      res.status(401).json(
        errorResponse(ErrorCodes.AUTH_INVALID_CREDENTIALS, 'Invalid email or password')
      );
      return;
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, student.password_hash);

    if (!isPasswordValid) {
      res.status(401).json(
        errorResponse(ErrorCodes.AUTH_INVALID_CREDENTIALS, 'Invalid email or password')
      );
      return;
    }

    // Generate and save OTP
    const otp = generateOTP();
    await saveOTP(student.id, UserType.STUDENT, otp);

    // Send OTP email
    await sendOTPEmail(email, otp, `${student.first_name} ${student.last_name}`);

    log.info('Login OTP sent:', { studentId: student.id, email });

    res.status(200).json(
      successResponse(
        { email: student.email },
        'OTP sent to your email. Please verify to complete login.'
      )
    );
  } catch (error: any) {
    log.error('Student login error:', { error: error.message });
    next(error);
  }
}

/**
 * Verify Login OTP
 * POST /api/v1/auth/student/verify-login
 */
export async function verifyLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp } = req.body;

    // Find student
    const student = await prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Student not found')
      );
      return;
    }

    // Verify OTP
    const isValid = await verifyOTP(student.id, UserType.STUDENT, otp);

    if (!isValid) {
      res.status(400).json(
        errorResponse(ErrorCodes.AUTH_OTP_INVALID, 'Invalid or expired OTP')
      );
      return;
    }

    // Delete OTP after successful verification
    await deleteOTP(student.id, UserType.STUDENT);

    // Generate tokens
    const tokens = generateTokenPair({
      userId: student.id,
      email: student.email,
      userType: UserType.STUDENT,
    });

    log.info('Student logged in successfully:', { studentId: student.id, email });

    res.status(200).json(
      successResponse(
        {
          ...tokens,
          user: {
            id: student.id,
            email: student.email,
            name: `${student.first_name} ${student.last_name}`,
            userType: UserType.STUDENT,
          },
        },
        'Login successful'
      )
    );
  } catch (error: any) {
    log.error('Login verification error:', { error: error.message });
    next(error);
  }
}

/**
 * Refresh Token
 * POST /api/v1/auth/refresh
 */
export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body;

    // Verify refresh token
    const payload = verifyRefreshToken(refreshToken);

    if (!payload) {
      res.status(401).json(
        errorResponse(ErrorCodes.AUTH_TOKEN_INVALID, 'Invalid or expired refresh token')
      );
      return;
    }

    // Generate new tokens
    const tokens = generateTokenPair({
      userId: payload.userId,
      email: payload.email,
      userType: payload.userType,
    });

    log.info('Token refreshed successfully:', { userId: payload.userId });

    res.status(200).json(
      successResponse(tokens, 'Token refreshed successfully')
    );
  } catch (error: any) {
    log.error('Token refresh error:', { error: error.message });
    next(error);
  }
}

/**
 * Logout
 * POST /api/v1/auth/logout
 */
export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // In a more complete implementation, we would invalidate the refresh token here
    // For now, we just return success (client should delete tokens)
    
    log.info('User logged out:', { userId: req.user?.id });

    res.status(200).json(
      successResponse(null, 'Logged out successfully')
    );
  } catch (error: any) {
    log.error('Logout error:', { error: error.message });
    next(error);
  }
}

/**
 * Forgot Password
 * POST /api/v1/auth/forgot-password
 */
export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body;

    // Find student
    const student = await prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      // Don't reveal if email exists or not (security)
      res.status(200).json(
        successResponse(
          { email },
          'If the email exists, a password reset OTP has been sent.'
        )
      );
      return;
    }

    // Generate and save OTP
    const otp = generateOTP();
    await saveOTP(student.id, UserType.STUDENT, otp);

    // Send password reset email
    await sendPasswordResetEmail(email, otp, `${student.first_name} ${student.last_name}`);

    log.info('Password reset OTP sent:', { studentId: student.id, email });

    res.status(200).json(
      successResponse(
        { email },
        'If the email exists, a password reset OTP has been sent.'
      )
    );
  } catch (error: any) {
    log.error('Forgot password error:', { error: error.message });
    next(error);
  }
}

/**
 * Verify Reset OTP
 * POST /api/v1/auth/verify-reset-otp
 */
export async function verifyResetOTP(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp } = req.body;

    // Find student
    const student = await prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Student not found')
      );
      return;
    }

    // Verify OTP (but don't delete it yet - needed for reset password)
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        user_id: student.id,
        user_type: UserType.STUDENT,
        otp,
        is_used: false,
        expires_at: {
          gt: new Date(),
        },
      },
    });

    if (!otpRecord) {
      res.status(400).json(
        errorResponse(ErrorCodes.AUTH_OTP_INVALID, 'Invalid or expired OTP')
      );
      return;
    }

    log.info('Reset OTP verified:', { studentId: student.id, email });

    res.status(200).json(
      successResponse(
        { email },
        'OTP verified. You can now reset your password.'
      )
    );
  } catch (error: any) {
    log.error('Verify reset OTP error:', { error: error.message });
    next(error);
  }
}

/**
 * Reset Password
 * POST /api/v1/auth/reset-password
 */
export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp, newPassword } = req.body;

    // Find student
    const student = await prisma.student.findUnique({
      where: { email },
    });

    if (!student) {
      res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Student not found')
      );
      return;
    }

    // Verify OTP
    const isValid = await verifyOTP(student.id, UserType.STUDENT, otp);

    if (!isValid) {
      res.status(400).json(
        errorResponse(ErrorCodes.AUTH_OTP_INVALID, 'Invalid or expired OTP')
      );
      return;
    }

    // Hash new password
    const password_hash = await hashPassword(newPassword);

    // Update password
    await prisma.student.update({
      where: { id: student.id },
      data: { password_hash },
    });

    // Delete OTP
    await deleteOTP(student.id, UserType.STUDENT);

    log.info('Password reset successfully:', { studentId: student.id, email });

    res.status(200).json(
      successResponse(
        { email },
        'Password reset successfully. You can now login with your new password.'
      )
    );
  } catch (error: any) {
    log.error('Reset password error:', { error: error.message });
    next(error);
  }
}

/**
 * Change Password (Authenticated)
 * PUT /api/v1/auth/change-password
 */
export async function changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user!.id;

    // Find student
    const student = await prisma.student.findUnique({
      where: { id: userId },
    });

    if (!student) {
      res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Student not found')
      );
      return;
    }

    // Verify current password
    const isPasswordValid = await comparePassword(currentPassword, student.password_hash);

    if (!isPasswordValid) {
      res.status(401).json(
        errorResponse(ErrorCodes.AUTH_INVALID_CREDENTIALS, 'Current password is incorrect')
      );
      return;
    }

    // Check if new password is same as current
    const isSamePassword = await comparePassword(newPassword, student.password_hash);

    if (isSamePassword) {
      res.status(400).json(
        errorResponse(ErrorCodes.VALIDATION_ERROR, 'New password must be different from current password')
      );
      return;
    }

    // Hash new password
    const password_hash = await hashPassword(newPassword);

    // Update password
    await prisma.student.update({
      where: { id: userId },
      data: { password_hash },
    });

    log.info('Password changed successfully:', { studentId: userId });

    res.status(200).json(
      successResponse(null, 'Password changed successfully')
    );
  } catch (error: any) {
    log.error('Change password error:', { error: error.message });
    next(error);
  }
}
