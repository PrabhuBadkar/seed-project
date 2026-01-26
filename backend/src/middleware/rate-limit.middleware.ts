/**
 * Rate Limiting Middleware
 * 
 * Implements rate limiting to prevent API abuse and brute force attacks
 */

import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import log from '../config/logger';

/**
 * Global rate limiter - applies to all requests
 * 100 requests per minute per IP
 */
export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per window
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again later.',
    },
    timestamp: new Date().toISOString(),
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: (req: Request, res: Response) => {
    log.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests from this IP, please try again later.',
      },
      timestamp: new Date().toISOString(),
    });
  },
});

/**
 * Auth endpoints rate limiter - stricter limits for authentication
 * 5 requests per 15 minutes per IP
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  skipSuccessfulRequests: true, // Don't count successful requests
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts, please try again after 15 minutes.',
    },
    timestamp: new Date().toISOString(),
  },
  handler: (req: Request, res: Response) => {
    log.warn('Auth rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      success: false,
      error: {
        code: 'AUTH_RATE_LIMIT_EXCEEDED',
        message: 'Too many authentication attempts, please try again after 15 minutes.',
      },
      timestamp: new Date().toISOString(),
    });
  },
});

/**
 * File upload rate limiter
 * 10 uploads per hour per user
 */
export const fileUploadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per window
  keyGenerator: (req: Request) => {
    // Use user ID if authenticated, otherwise IP
    return req.user?.id || req.ip || 'unknown';
  },
  message: {
    success: false,
    error: {
      code: 'FILE_UPLOAD_RATE_LIMIT_EXCEEDED',
      message: 'Too many file uploads, please try again later.',
    },
    timestamp: new Date().toISOString(),
  },
  handler: (req: Request, res: Response) => {
    log.warn('File upload rate limit exceeded', {
      user_id: req.user?.id,
      ip: req.ip,
      path: req.path,
    });
    res.status(429).json({
      success: false,
      error: {
        code: 'FILE_UPLOAD_RATE_LIMIT_EXCEEDED',
        message: 'Too many file uploads, please try again later.',
      },
      timestamp: new Date().toISOString(),
    });
  },
});

/**
 * Notification creation rate limiter
 * 50 notifications per hour per user
 */
export const notificationRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // 50 notifications per window
  keyGenerator: (req: Request) => {
    return req.user?.id || req.ip || 'unknown';
  },
  message: {
    success: false,
    error: {
      code: 'NOTIFICATION_RATE_LIMIT_EXCEEDED',
      message: 'Too many notifications created, please try again later.',
    },
    timestamp: new Date().toISOString(),
  },
  handler: (req: Request, res: Response) => {
    log.warn('Notification rate limit exceeded', {
      user_id: req.user?.id,
      ip: req.ip,
    });
    res.status(429).json({
      success: false,
      error: {
        code: 'NOTIFICATION_RATE_LIMIT_EXCEEDED',
        message: 'Too many notifications created, please try again later.',
      },
      timestamp: new Date().toISOString(),
    });
  },
});

/**
 * API abuse detection - very strict limits for suspicious behavior
 * 200 requests per 5 minutes per IP
 */
export const abuseDetectionLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 200, // 200 requests per window
  message: {
    success: false,
    error: {
      code: 'API_ABUSE_DETECTED',
      message: 'Suspicious activity detected. Your IP has been temporarily blocked.',
    },
    timestamp: new Date().toISOString(),
  },
  handler: (req: Request, res: Response) => {
    log.error('API abuse detected', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      user_agent: req.headers['user-agent'],
    });
    res.status(429).json({
      success: false,
      error: {
        code: 'API_ABUSE_DETECTED',
        message: 'Suspicious activity detected. Your IP has been temporarily blocked.',
      },
      timestamp: new Date().toISOString(),
    });
  },
});
