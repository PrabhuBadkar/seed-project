/**
 * Request Validation Middleware
 * 
 * Validates request data using Zod schemas
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import log from '../config/logger';
import { validationErrorResponse } from '../utils/response.util';

/**
 * Validate request using Zod schema
 * 
 * @param schema - Zod schema to validate against
 * @returns Express middleware function
 */
export function validateRequest(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request data
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params
      });
      
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        log.warn('Request validation failed', {
          path: req.path,
          method: req.method,
          errors: error.errors,
          user_id: (req as any).user?.id
        });
        
        return res.status(400).json(validationErrorResponse(error));
      }
      
      // Unexpected error
      log.error('Validation middleware error', {
        error: error.message,
        stack: error.stack
      });
      
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred during validation'
        },
        timestamp: new Date().toISOString()
      });
    }
  };
}
