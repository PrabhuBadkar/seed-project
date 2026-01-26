/**
 * Authentication Validators
 * 
 * Zod schemas for validating authentication requests
 */

import { z } from 'zod';
import { UserType } from 'placement-system-shared';

/**
 * Student registration schema
 */
export const studentRegistrationSchema = z.object({
  body: z.object({
    urn: z.string()
      .min(5, 'URN must be at least 5 characters')
      .max(20, 'URN must not exceed 20 characters')
      .regex(/^[A-Z0-9]+$/, 'URN must contain only uppercase letters and numbers'),
    email: z.string()
      .email('Invalid email format')
      .max(255, 'Email must not exceed 255 characters')
      .toLowerCase(),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must not exceed 128 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/, 'Password must contain at least one special character'),
    mobile: z.string()
      .regex(/^[6-9][0-9]{9}$/, 'Invalid mobile number format (must be 10 digits starting with 6-9)'),
    first_name: z.string()
      .min(2, 'First name must be at least 2 characters')
      .max(100, 'First name must not exceed 100 characters')
      .regex(/^[a-zA-Z\s.'-]+$/, 'First name can only contain letters, spaces, dots, hyphens, and apostrophes'),
    last_name: z.string()
      .min(2, 'Last name must be at least 2 characters')
      .max(100, 'Last name must not exceed 100 characters')
      .regex(/^[a-zA-Z\s.'-]+$/, 'Last name can only contain letters, spaces, dots, hyphens, and apostrophes'),
    department_id: z.string()
      .uuid('Invalid department ID format'),
  }),
});

/**
 * Verify email schema
 */
export const verifyEmailSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email format')
      .toLowerCase(),
    otp: z.string()
      .length(6, 'OTP must be exactly 6 digits')
      .regex(/^[0-9]{6}$/, 'OTP must contain only numbers'),
  }),
});

/**
 * Login schema
 */
export const loginSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email format')
      .toLowerCase(),
    password: z.string()
      .min(1, 'Password is required'),
  }),
});

/**
 * Verify login OTP schema
 */
export const verifyLoginSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email format')
      .toLowerCase(),
    otp: z.string()
      .length(6, 'OTP must be exactly 6 digits')
      .regex(/^[0-9]{6}$/, 'OTP must contain only numbers'),
  }),
});

/**
 * Refresh token schema
 */
export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string()
      .min(1, 'Refresh token is required'),
  }),
});

/**
 * Forgot password schema
 */
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email format')
      .toLowerCase(),
  }),
});

/**
 * Verify reset OTP schema
 */
export const verifyResetOTPSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email format')
      .toLowerCase(),
    otp: z.string()
      .length(6, 'OTP must be exactly 6 digits')
      .regex(/^[0-9]{6}$/, 'OTP must contain only numbers'),
  }),
});

/**
 * Reset password schema
 */
export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email format')
      .toLowerCase(),
    otp: z.string()
      .length(6, 'OTP must be exactly 6 digits')
      .regex(/^[0-9]{6}$/, 'OTP must contain only numbers'),
    newPassword: z.string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must not exceed 128 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/, 'Password must contain at least one special character'),
  }),
});

/**
 * Change password schema
 */
export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string()
      .min(1, 'Current password is required'),
    newPassword: z.string()
      .min(8, 'New password must be at least 8 characters')
      .max(128, 'New password must not exceed 128 characters')
      .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'New password must contain at least one number')
      .regex(/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/, 'New password must contain at least one special character'),
  }),
});

/**
 * Validation middleware factory
 * @param schema - Zod schema to validate against
 */
export function validate(schema: z.ZodSchema) {
  return async (req: any, res: any, next: any) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
            details: errors,
          },
          timestamp: new Date().toISOString(),
        });
      }
      next(error);
    }
  };
}
