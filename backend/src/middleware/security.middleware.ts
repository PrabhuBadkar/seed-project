/**
 * Security Middleware
 * 
 * Additional security headers and validations
 */

import { Request, Response, NextFunction } from 'express';
import { errorResponse, ErrorCodes } from '../utils/response.util';
import log from '../config/logger';

/**
 * Validate Content-Type header for POST/PUT/PATCH requests
 */
export function validateContentType(req: Request, res: Response, next: NextFunction) {
  // Only check for requests with body
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    
    // Allow multipart/form-data for file uploads
    if (contentType && contentType.includes('multipart/form-data')) {
      return next();
    }
    
    // Require application/json for other requests
    if (!contentType || !contentType.includes('application/json')) {
      log.warn('Invalid Content-Type header', {
        content_type: contentType,
        path: req.path,
        method: req.method,
        ip: req.ip,
      });
      
      return res.status(415).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Content-Type must be application/json',
          [{ message: 'Please set Content-Type header to application/json' }]
        )
      );
    }
  }
  
  next();
}

/**
 * Enforce request size limits
 * Express already has body-parser limits, this is an additional check
 */
export function enforceRequestSizeLimits(req: Request, res: Response, next: NextFunction) {
  const contentLength = req.headers['content-length'];
  
  if (contentLength) {
    const sizeInMB = parseInt(contentLength) / (1024 * 1024);
    const maxSize = 10; // 10MB
    
    if (sizeInMB > maxSize) {
      log.warn('Request size exceeds limit', {
        size_mb: sizeInMB.toFixed(2),
        max_mb: maxSize,
        path: req.path,
        ip: req.ip,
      });
      
      return res.status(413).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          `Request size exceeds ${maxSize}MB limit`,
          [{ message: `Maximum request size is ${maxSize}MB` }]
        )
      );
    }
  }
  
  next();
}

/**
 * Add security headers
 * Note: Helmet middleware already adds most security headers
 * This is for additional custom headers
 */
export function addSecurityHeaders(req: Request, res: Response, next: NextFunction): void {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions policy
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  next();
}

/**
 * Validate request origin (basic CSRF protection)
 */
export function validateOrigin(req: Request, res: Response, next: NextFunction) {
  // Skip for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  const origin = req.headers.origin || req.headers.referer;
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
  
  // Check if origin is allowed
  if (origin) {
    const isAllowed = allowedOrigins.some(allowed => origin.startsWith(allowed));
    
    if (!isAllowed) {
      log.warn('Request from unauthorized origin', {
        origin,
        path: req.path,
        method: req.method,
        ip: req.ip,
      });
      
      return res.status(403).json(
        errorResponse(
          ErrorCodes.PERMISSION_DENIED,
          'Request from unauthorized origin',
          [{ message: 'This origin is not allowed to access this API' }]
        )
      );
    }
  }
  
  next();
}

/**
 * Log suspicious requests
 */
export function logSuspiciousRequests(req: Request, res: Response, next: NextFunction): void {
  const suspiciousPatterns = [
    /\.\./,  // Path traversal
    /<script/i,  // XSS attempt
    /union.*select/i,  // SQL injection
    /javascript:/i,  // XSS attempt
    /eval\(/i,  // Code injection
  ];
  
  const requestString = JSON.stringify({
    body: req.body,
    query: req.query,
    params: req.params,
  });
  
  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(requestString));
  
  if (isSuspicious) {
    log.warn('Suspicious request detected', {
      path: req.path,
      method: req.method,
      ip: req.ip,
      user_agent: req.headers['user-agent'],
      body: req.body,
      query: req.query,
    });
  }
  
  next();
}
