/**
 * CORS Configuration
 * 
 * Configure Cross-Origin Resource Sharing (CORS) settings
 */

import { CorsOptions } from 'cors';
import { config, isDevelopment } from './env';

/**
 * Allowed origins for CORS
 * In development: allow localhost
 * In production: only allow specific frontend URL
 */
const allowedOrigins = isDevelopment
  ? [
      'http://localhost:3000',
      'http://localhost:5173', // Vite default port
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
      config.frontendUrl,
    ]
  : [config.frontendUrl];

/**
 * CORS options configuration
 */
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, Postman, curl)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS policy`));
    }
  },
  
  // Allow credentials (cookies, authorization headers)
  credentials: true,
  
  // Allowed HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  
  // Allowed headers
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
  ],
  
  // Exposed headers (accessible to client)
  exposedHeaders: [
    'Content-Length',
    'Content-Type',
    'X-Total-Count',
    'X-Page',
    'X-Per-Page',
  ],
  
  // Preflight request cache duration (in seconds)
  maxAge: 86400, // 24 hours
  
  // Pass the CORS preflight response to the next handler
  preflightContinue: false,
  
  // Provide a status code to use for successful OPTIONS requests
  optionsSuccessStatus: 204,
};

export default corsOptions;
