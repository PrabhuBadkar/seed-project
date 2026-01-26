/**
 * Password Hashing Utilities
 * 
 * Hash and compare passwords using bcrypt
 */

import bcrypt from 'bcryptjs';
import { config } from '../config/env';
import { validatePassword } from 'placement-system-shared';

/**
 * Hash a password using bcrypt
 * @param password - Plain text password
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(config.bcrypt.rounds);
  const hash = await bcrypt.hash(password, salt);
  return hash;
}

/**
 * Compare a plain text password with a hash
 * @param password - Plain text password
 * @param hash - Hashed password
 * @returns True if password matches hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Validate password strength using shared validation rules
 * @param password - Plain text password
 * @returns Validation result with errors if any
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  errors: string[];
} {
  return validatePassword(password);
}

/**
 * Check if a string is a valid bcrypt hash
 * @param hash - String to check
 * @returns True if valid bcrypt hash format
 */
export function isValidHash(hash: string): boolean {
  // Bcrypt hashes start with $2a$, $2b$, or $2y$ and are 60 characters long
  return /^\$2[aby]\$\d{2}\$.{53}$/.test(hash);
}
