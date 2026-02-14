/**
 * Sanitization Utilities
 * 
 * Functions to sanitize and clean user input to prevent XSS and injection attacks
 */

import validator from 'validator';

/**
 * Sanitize string input - remove HTML tags and trim whitespace
 * 
 * @param input - String to sanitize
 * @returns Sanitized string
 */
export function sanitizeString(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  // Remove HTML tags
  let sanitized = validator.stripLow(input);
  sanitized = validator.escape(sanitized);
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  return sanitized;
}

/**
 * Sanitize email - convert to lowercase and trim
 * 
 * @param email - Email to sanitize
 * @returns Sanitized email
 */
export function sanitizeEmail(email: string): string {
  if (!email || typeof email !== 'string') {
    return '';
  }
  
  return validator.normalizeEmail(email) || email.toLowerCase().trim();
}

/**
 * Sanitize filename - remove special characters and limit length
 * 
 * @param filename - Filename to sanitize
 * @returns Sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  if (!filename || typeof filename !== 'string') {
    return '';
  }
  
  // Remove path traversal attempts
  let sanitized = filename.replace(/\.\./g, '');
  
  // Remove special characters except dots, dashes, and underscores
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  // Limit length to 255 characters
  sanitized = sanitized.substring(0, 255);
  
  return sanitized;
}

/**
 * Sanitize URL - validate and normalize
 * 
 * @param url - URL to sanitize
 * @returns Sanitized URL or empty string if invalid
 */
export function sanitizeUrl(url: string): string {
  if (!url || typeof url !== 'string') {
    return '';
  }
  
  // Check if valid URL
  if (!validator.isURL(url, { protocols: ['http', 'https'], require_protocol: true })) {
    return '';
  }
  
  return url.trim();
}

/**
 * Sanitize phone number - remove non-numeric characters
 * 
 * @param phone - Phone number to sanitize
 * @returns Sanitized phone number
 */
export function sanitizePhone(phone: string): string {
  if (!phone || typeof phone !== 'string') {
    return '';
  }
  
  // Keep only digits and + sign
  return phone.replace(/[^\d+]/g, '');
}

/**
 * Sanitize object - recursively sanitize all string values
 * 
 * @param obj - Object to sanitize
 * @returns Sanitized object
 */
export function sanitizeObject(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }
  
  if (typeof obj === 'object') {
    const sanitized: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
    }
    return sanitized;
  }
  
  return obj;
}

/**
 * Remove XSS attempts from string
 * 
 * @param input - String to clean
 * @returns Cleaned string
 */
export function removeXSS(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  // Remove script tags
  let cleaned = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove event handlers
  cleaned = cleaned.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: protocol
  cleaned = cleaned.replace(/javascript:/gi, '');
  
  // Remove data: protocol
  cleaned = cleaned.replace(/data:text\/html/gi, '');
  
  return cleaned;
}

/**
 * Validate and sanitize path to prevent path traversal
 * 
 * @param path - Path to sanitize
 * @returns Sanitized path or empty string if invalid
 */
export function sanitizePath(path: string): string {
  if (!path || typeof path !== 'string') {
    return '';
  }
  
  // Remove path traversal attempts
  let sanitized = path.replace(/\.\./g, '');
  
  // Remove leading slashes
  sanitized = sanitized.replace(/^\/+/, '');
  
  // Remove multiple slashes
  sanitized = sanitized.replace(/\/+/g, '/');
  
  return sanitized;
}

/**
 * Sanitize search query - limit length and remove special characters
 * 
 * @param query - Search query to sanitize
 * @returns Sanitized query
 */
export function sanitizeSearchQuery(query: string): string {
  if (!query || typeof query !== 'string') {
    return '';
  }
  
  // Trim and limit length
  let sanitized = query.trim().substring(0, 200);
  
  // Remove special regex characters
  sanitized = sanitized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  return sanitized;
}
