/**
 * Express Application Setup
 * 
 * Configures Express app with middleware, routes, and error handling
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { corsOptions } from './config/cors';
import { config, isDevelopment } from './config/env';
import log from './config/logger';
import { errorResponse, ErrorCodes } from './utils/response.util';
import authRoutes from './routes/auth.routes';
import fileRoutes from './routes/file.routes';
import studentRoutes from './routes/student.routes';
import tpoDeptRoutes from './routes/tpo-dept.routes';
import recruiterRoutes from './routes/recruiter.routes';
import tpoAdminRoutes from './routes/tpo-admin.routes';
import notificationRoutes from './routes/notification.routes';
import { globalRateLimiter, abuseDetectionLimiter } from './middleware/rate-limit.middleware';
import { sanitizeRequest } from './middleware/sanitize.middleware';
import { 
  addSecurityHeaders, 
  validateContentType, 
  enforceRequestSizeLimits,
  logSuspiciousRequests 
} from './middleware/security.middleware';

/**
 * Create and configure Express application
 */
export function createApp(): Application {
  const app: Application = express();

  // ============================================
  // SECURITY MIDDLEWARE
  // ============================================
  
  // Helmet - Security headers
  app.use(helmet({
    contentSecurityPolicy: isDevelopment ? false : undefined,
    crossOriginEmbedderPolicy: false,
  }));

  // Additional security headers
  app.use(addSecurityHeaders);

  // Rate limiting - API abuse detection
  app.use(abuseDetectionLimiter);
  app.use(globalRateLimiter);

  // CORS - Cross-Origin Resource Sharing
  app.use(cors(corsOptions));

  // Content-Type validation
  app.use(validateContentType);

  // Request size limits
  app.use(enforceRequestSizeLimits);

  // Log suspicious requests
  app.use(logSuspiciousRequests);

  // ============================================
  // PARSING MIDDLEWARE
  // ============================================
  
  // Parse JSON bodies
  app.use(express.json({ limit: '10mb' }));
  
  // Parse URL-encoded bodies
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Sanitize all requests
  app.use(sanitizeRequest);

  // ============================================
  // LOGGING MIDDLEWARE
  // ============================================
  
  // Morgan - HTTP request logger
  if (isDevelopment) {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined', {
      stream: {
        write: (message: string) => log.http(message.trim()),
      },
    }));
  }

  // Custom request logger
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      log.http(`${req.method} ${req.path} ${res.statusCode} - ${duration}ms`);
    });
    
    next();
  });

  // ============================================
  // HEALTH CHECK ENDPOINTS
  // ============================================
  
  /**
   * Basic health check
   * GET /health
   */
  app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.env,
    });
  });

  /**
   * API status endpoint
   * GET /api/v1/status
   */
  app.get('/api/v1/status', (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        service: 'College Placement Management System API',
        version: '1.0.0',
        status: 'operational',
        timestamp: new Date().toISOString(),
        environment: config.env,
      },
    });
  });

  // ============================================
  // API ROUTES
  // ============================================
  
  // Mount routes
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/files', fileRoutes);
  app.use('/api/v1/student', studentRoutes);
  app.use('/api/v1/tpo-dept', tpoDeptRoutes);
  app.use('/api/v1/recruiter', recruiterRoutes);
  app.use('/api/v1/tpo-admin', tpoAdminRoutes);
  app.use('/api/v1/notifications', notificationRoutes);

  // API root endpoint
  app.get('/api/v1', (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: 'College Placement Management System API v1',
      data: {
        endpoints: {
          health: '/health',
          status: '/api/v1/status',
          auth: '/api/v1/auth',
          student: '/api/v1/student',
          tpoDept: '/api/v1/tpo-dept',
          recruiter: '/api/v1/recruiter',
          tpoAdmin: '/api/v1/tpo-admin',
          notifications: '/api/v1/notifications',
        },
      },
    });
  });

  // ============================================
  // 404 HANDLER
  // ============================================
  
  app.use((req: Request, res: Response) => {
    res.status(404).json(
      errorResponse(
        ErrorCodes.RESOURCE_NOT_FOUND,
        `Route ${req.method} ${req.path} not found`,
        [{
          path: req.path,
          method: req.method,
          message: 'This endpoint does not exist',
        }]
      )
    );
  });

  // ============================================
  // ERROR HANDLING MIDDLEWARE
  // ============================================
  
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    // Log error
    log.error('Unhandled error:', {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });

    // CORS errors
    if (err.message && err.message.includes('CORS')) {
      return res.status(403).json(
        errorResponse(
          ErrorCodes.PERMISSION_DENIED,
          'CORS policy violation',
          [{ message: err.message }]
        )
      );
    }

    // Default error response
    const statusCode = err.statusCode || err.status || 500;
    const errorCode = err.code || ErrorCodes.INTERNAL_ERROR;
    const message = err.message || 'An unexpected error occurred';

    res.status(statusCode).json(
      errorResponse(
        errorCode,
        message,
        err.details || undefined,
        isDevelopment ? err.stack : undefined
      )
    );
  });

  return app;
}

export default createApp;
