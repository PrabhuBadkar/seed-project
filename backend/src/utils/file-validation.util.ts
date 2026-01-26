/**
 * File Validation Utilities
 * 
 * Validate file uploads with magic number checking and security validations
 */

import { readFileSync } from 'fs';
import path from 'path';
import { sanitizeFilename } from './sanitize.util';

/**
 * File type magic numbers (file signatures)
 */
const MAGIC_NUMBERS: Record<string, string[]> = {
  'image/jpeg': ['FFD8FF'],
  'image/png': ['89504E47'],
  'image/gif': ['474946'],
  'application/pdf': ['255044462D'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['504B0304'], // DOCX
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['504B0304'], // XLSX
  'application/zip': ['504B0304'],
};

/**
 * Allowed file extensions by category
 */
export const ALLOWED_EXTENSIONS = {
  images: ['.jpg', '.jpeg', '.png', '.gif'],
  documents: ['.pdf', '.doc', '.docx'],
  spreadsheets: ['.xls', '.xlsx'],
  all: ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx', '.xls', '.xlsx'],
};

/**
 * File size limits by type (in bytes)
 */
export const FILE_SIZE_LIMITS = {
  'image/jpeg': 5 * 1024 * 1024, // 5MB
  'image/png': 5 * 1024 * 1024, // 5MB
  'image/gif': 5 * 1024 * 1024, // 5MB
  'application/pdf': 10 * 1024 * 1024, // 10MB
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 10 * 1024 * 1024, // 10MB
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 10 * 1024 * 1024, // 10MB
  default: 10 * 1024 * 1024, // 10MB default
};

/**
 * Get file magic number (first few bytes)
 * 
 * @param filePath - Path to file
 * @param bytes - Number of bytes to read
 * @returns Hex string of magic number
 */
function getFileMagicNumber(filePath: string, bytes: number = 8): string {
  try {
    const buffer = readFileSync(filePath);
    return buffer.toString('hex', 0, bytes).toUpperCase();
  } catch (error) {
    return '';
  }
}

/**
 * Validate file type using magic numbers
 * 
 * @param filePath - Path to file
 * @param expectedMimeType - Expected MIME type
 * @returns True if file type matches
 */
export function validateFileType(filePath: string, expectedMimeType: string): boolean {
  const magicNumber = getFileMagicNumber(filePath);
  const expectedMagicNumbers = MAGIC_NUMBERS[expectedMimeType];
  
  if (!expectedMagicNumbers) {
    return false;
  }
  
  return expectedMagicNumbers.some(expected => magicNumber.startsWith(expected));
}

/**
 * Validate file extension
 * 
 * @param filename - Filename to validate
 * @param allowedExtensions - Array of allowed extensions
 * @returns True if extension is allowed
 */
export function validateFileExtension(filename: string, allowedExtensions: string[]): boolean {
  const ext = path.extname(filename).toLowerCase();
  return allowedExtensions.includes(ext);
}

/**
 * Validate file size
 * 
 * @param fileSize - File size in bytes
 * @param mimeType - MIME type of file
 * @returns True if size is within limits
 */
export function validateFileSize(fileSize: number, mimeType: string): boolean {
  const limit = (FILE_SIZE_LIMITS as any)[mimeType] || FILE_SIZE_LIMITS.default;
  return fileSize <= limit;
}

/**
 * Validate filename for security
 * 
 * @param filename - Filename to validate
 * @returns Object with validation result and sanitized filename
 */
export function validateFilename(filename: string): { valid: boolean; sanitized: string; errors: string[] } {
  const errors: string[] = [];
  
  // Check if filename is empty
  if (!filename || filename.trim() === '') {
    errors.push('Filename cannot be empty');
    return { valid: false, sanitized: '', errors };
  }
  
  // Check for path traversal attempts
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    errors.push('Filename contains invalid characters');
  }
  
  // Check filename length
  if (filename.length > 255) {
    errors.push('Filename is too long (max 255 characters)');
  }
  
  // Sanitize filename
  const sanitized = sanitizeFilename(filename);
  
  return {
    valid: errors.length === 0,
    sanitized,
    errors,
  };
}

/**
 * Validate image dimensions
 * 
 * @param width - Image width
 * @param height - Image height
 * @param maxWidth - Maximum allowed width
 * @param maxHeight - Maximum allowed height
 * @returns True if dimensions are within limits
 */
export function validateImageDimensions(
  width: number,
  height: number,
  maxWidth: number = 4096,
  maxHeight: number = 4096
): boolean {
  return width <= maxWidth && height <= maxHeight && width > 0 && height > 0;
}

/**
 * Validate image aspect ratio
 * 
 * @param width - Image width
 * @param height - Image height
 * @param minRatio - Minimum aspect ratio
 * @param maxRatio - Maximum aspect ratio
 * @returns True if aspect ratio is within range
 */
export function validateImageAspectRatio(
  width: number,
  height: number,
  minRatio: number = 0.1,
  maxRatio: number = 10
): boolean {
  const ratio = width / height;
  return ratio >= minRatio && ratio <= maxRatio;
}

/**
 * Comprehensive file validation
 * 
 * @param file - File object from multer
 * @param options - Validation options
 * @returns Validation result
 */
export function validateFile(
  file: Express.Multer.File,
  options: {
    allowedExtensions?: string[];
    maxSize?: number;
    checkMagicNumber?: boolean;
  } = {}
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Validate filename
  const filenameValidation = validateFilename(file.originalname);
  if (!filenameValidation.valid) {
    errors.push(...filenameValidation.errors);
  }
  
  // Validate extension
  if (options.allowedExtensions) {
    if (!validateFileExtension(file.originalname, options.allowedExtensions)) {
      errors.push(`File type not allowed. Allowed types: ${options.allowedExtensions.join(', ')}`);
    }
  }
  
  // Validate size
  const maxSize = options.maxSize || (FILE_SIZE_LIMITS as any)[file.mimetype] || FILE_SIZE_LIMITS.default;
  if (!validateFileSize(file.size, file.mimetype)) {
    errors.push(`File size exceeds limit of ${(maxSize / (1024 * 1024)).toFixed(2)}MB`);
  }
  
  // Validate magic number
  if (options.checkMagicNumber && file.path) {
    if (!validateFileType(file.path, file.mimetype)) {
      errors.push('File type does not match its content');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
