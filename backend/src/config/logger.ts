/**
 * Logger Configuration
 * 
 * Winston logger setup with console and file transports
 * Masks sensitive data in logs
 */

import winston from 'winston';
import path from 'path';
import { config } from './env';

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

// Tell winston about our colors
winston.addColors(colors);

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    if (stack) {
      log += `\n${stack}`;
    }
    return log;
  })
);

// Console format with colors
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  logFormat
);

// File format without colors
const fileFormat = winston.format.combine(
  winston.format.uncolorize(),
  logFormat
);

/**
 * Mask sensitive data in logs
 */
function maskSensitiveData(data: any): any {
  if (typeof data !== 'object' || data === null) {
    return data;
  }

  const sensitiveFields = [
    'password',
    'password_hash',
    'token',
    'accessToken',
    'refreshToken',
    'jwt',
    'secret',
    'apiKey',
    'authorization',
  ];

  const masked = { ...data };

  for (const key in masked) {
    if (sensitiveFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
      masked[key] = '***MASKED***';
    } else if (typeof masked[key] === 'object' && masked[key] !== null) {
      masked[key] = maskSensitiveData(masked[key]);
    }
  }

  return masked;
}

/**
 * Create Winston logger instance
 */
const logger = winston.createLogger({
  level: config.logging.level,
  levels,
  transports: [
    // Console transport
    new winston.transports.Console({
      format: consoleFormat,
    }),
    
    // File transport for errors
    new winston.transports.File({
      filename: path.join(config.logging.filePath.replace('app.log', 'error.log')),
      level: 'error',
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    
    // File transport for all logs
    new winston.transports.File({
      filename: config.logging.filePath,
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
  // Don't exit on handled exceptions
  exitOnError: false,
});

/**
 * Logger wrapper with sensitive data masking
 */
export const log = {
  error: (message: string, meta?: any) => {
    logger.error(message, maskSensitiveData(meta));
  },
  
  warn: (message: string, meta?: any) => {
    logger.warn(message, maskSensitiveData(meta));
  },
  
  info: (message: string, meta?: any) => {
    logger.info(message, maskSensitiveData(meta));
  },
  
  http: (message: string, meta?: any) => {
    logger.http(message, maskSensitiveData(meta));
  },
  
  debug: (message: string, meta?: any) => {
    logger.debug(message, maskSensitiveData(meta));
  },
};

// Export raw logger for advanced use cases
export { logger };

export default log;
