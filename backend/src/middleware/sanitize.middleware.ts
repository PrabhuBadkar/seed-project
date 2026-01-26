/**
 * Sanitization Middleware
 * 
 * Automatically sanitize request body, query, and params
 */

import { Request, Response, NextFunction } from 'express';
import { sanitizeObject } from '../utils/sanitize.util';
import log from '../config/logger';

/**
 * Sanitize request body
 * Removes HTML tags and trims whitespace from all string values
 */
export function sanitizeBody(req: Request, res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    try {
      req.body = sanitizeObject(req.body);
      log.debug('Request body sanitized', {
        path: req.path,
        method: req.method,
      });
    } catch (error: any) {
      log.error('Error sanitizing request body', {
        error: error.message,
        path: req.path,
      });
    }
  }
  next();
}

/**
 * Sanitize query parameters
 */
export function sanitizeQuery(req: Request, res: Response, next: NextFunction): void {
  if (req.query && typeof req.query === 'object') {
    try {
      req.query = sanitizeObject(req.query);
      log.debug('Query parameters sanitized', {
        path: req.path,
        method: req.method,
      });
    } catch (error: any) {
      log.error('Error sanitizing query parameters', {
        error: error.message,
        path: req.path,
      });
    }
  }
  next();
}

/**
 * Sanitize route parameters
 */
export function sanitizeParams(req: Request, res: Response, next: NextFunction): void {
  if (req.params && typeof req.params === 'object') {
    try {
      req.params = sanitizeObject(req.params);
      log.debug('Route parameters sanitized', {
        path: req.path,
        method: req.method,
      });
    } catch (error: any) {
      log.error('Error sanitizing route parameters', {
        error: error.message,
        path: req.path,
      });
    }
  }
  next();
}

/**
 * Sanitize all request data (body, query, params)
 */
export function sanitizeRequest(req: Request, res: Response, next: NextFunction): void {
  sanitizeBody(req, res, () => {
    sanitizeQuery(req, res, () => {
      sanitizeParams(req, res, next);
    });
  });
}
