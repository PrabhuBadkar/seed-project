/**
 * JWT Token Utilities
 * 
 * Generate and verify JWT tokens for authentication
 */

import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { UserAuthPayload } from 'placement-system-shared';

/**
 * Generate access token (8h expiry)
 */
export function generateAccessToken(payload: Omit<UserAuthPayload, 'type'>): string {
  const tokenPayload: UserAuthPayload = {
    ...payload,
    type: 'access',
  };

  const options: jwt.SignOptions = {
    expiresIn: config.jwt.expiresIn as any,
  };

  return jwt.sign(tokenPayload, config.jwt.secret, options);
}

/**
 * Generate refresh token (7d expiry)
 */
export function generateRefreshToken(payload: Omit<UserAuthPayload, 'type'>): string {
  const tokenPayload: UserAuthPayload = {
    ...payload,
    type: 'refresh',
  };

  const options: jwt.SignOptions = {
    expiresIn: config.jwt.refreshExpiresIn as any,
  };

  return jwt.sign(tokenPayload, config.jwt.refreshSecret, options);
}

/**
 * Verify access token
 * @returns Decoded payload or null if invalid
 */
export function verifyAccessToken(token: string): UserAuthPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as UserAuthPayload;
    
    // Verify token type
    if (decoded.type !== 'access') {
      return null;
    }
    
    return decoded;
  } catch (error) {
    // Token is invalid or expired
    return null;
  }
}

/**
 * Verify refresh token
 * @returns Decoded payload or null if invalid
 */
export function verifyRefreshToken(token: string): UserAuthPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwt.refreshSecret) as UserAuthPayload;
    
    // Verify token type
    if (decoded.type !== 'refresh') {
      return null;
    }
    
    return decoded;
  } catch (error) {
    // Token is invalid or expired
    return null;
  }
}

/**
 * Decode token without verification (for debugging)
 * @returns Decoded payload or null if invalid format
 */
export function decodeToken(token: string): UserAuthPayload | null {
  try {
    const decoded = jwt.decode(token) as UserAuthPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

/**
 * Generate both access and refresh tokens
 */
export function generateTokenPair(payload: Omit<UserAuthPayload, 'type'>) {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
    expiresIn: config.jwt.expiresIn,
  };
}
