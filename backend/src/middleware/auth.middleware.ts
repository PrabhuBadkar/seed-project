/**
 * Authentication Middleware
 * 
 * Verify JWT tokens and attach user information to request
 */

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.util';
import { errorResponse, ErrorCodes } from '../utils/response.util';
import log from '../config/logger';

/**
 * Authenticate middleware
 * Verifies JWT token from Authorization header and attaches user to request
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json(
        errorResponse(
          ErrorCodes.AUTH_UNAUTHORIZED,
          'Authorization header is required',
          [{ message: 'Please provide a valid access token' }]
        )
      );
      return;
    }

    // Check if header starts with "Bearer "
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json(
        errorResponse(
          ErrorCodes.AUTH_UNAUTHORIZED,
          'Invalid authorization header format',
          [{ message: 'Authorization header must be in format: Bearer <token>' }]
        )
      );
      return;
    }

    // Extract token
    const token = authHeader.substring(7); // Remove "Bearer " prefix

    if (!token) {
      res.status(401).json(
        errorResponse(
          ErrorCodes.AUTH_UNAUTHORIZED,
          'Access token is required',
          [{ message: 'Please provide a valid access token' }]
        )
      );
      return;
    }

    // Verify token
    const payload = verifyAccessToken(token);

    if (!payload) {
      res.status(401).json(
        errorResponse(
          ErrorCodes.AUTH_TOKEN_INVALID,
          'Invalid or expired access token',
          [{ message: 'Please login again to get a new access token' }]
        )
      );
      return;
    }

    // Attach user information to request
    req.user = {
      id: payload.userId,
      email: payload.email,
      role: payload.userType,
    };

    log.debug('User authenticated:', {
      userId: req.user.id,
      email: req.user.email,
      role: req.user.role,
    });

    next();
  } catch (error: any) {
    log.error('Authentication error:', { error: error.message });
    res.status(500).json(
      errorResponse(
        ErrorCodes.INTERNAL_ERROR,
        'Authentication failed',
        [{ message: 'An error occurred during authentication' }]
      )
    );
  }
}

/**
 * Optional authentication middleware
 * Attaches user to request if token is provided, but doesn't require it
 */
export function optionalAuthenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user
      next();
      return;
    }

    const token = authHeader.substring(7);

    if (!token) {
      next();
      return;
    }

    // Verify token
    const payload = verifyAccessToken(token);

    if (payload) {
      // Attach user information to request
      req.user = {
        id: payload.userId,
        email: payload.email,
        role: payload.userType,
      };
    }

    next();
  } catch (error: any) {
    log.error('Optional authentication error:', { error: error.message });
    // Continue without user on error
    next();
  }
}
