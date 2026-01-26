/**
 * File Upload Middleware
 * 
 * Configure Multer for memory storage with validation
 */

import multer from 'multer';
import { Request } from 'express';
import { FILE_UPLOAD_LIMITS } from 'placement-system-shared';
import { errorResponse, ErrorCodes } from '../utils/response.util';
import log from '../config/logger';

/**
 * Configure Multer for memory storage
 * Files are stored in memory as Buffer objects
 */
const storage = multer.memoryStorage();

/**
 * File filter function to validate MIME types
 */
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback
) => {
  // Get file category from request (document, resume, photo)
  const category = req.body.category || 'document';
  
  // Get allowed MIME types for this category
  const allowedTypes = getAllowedMimeTypes(category);
  
  // Check if file MIME type is allowed
  if (allowedTypes.includes(file.mimetype)) {
    log.debug('File type accepted:', {
      filename: file.originalname,
      mimetype: file.mimetype,
      category,
    });
    callback(null, true);
  } else {
    log.warn('File type rejected:', {
      filename: file.originalname,
      mimetype: file.mimetype,
      category,
      allowedTypes,
    });
    callback(
      new Error(
        `Invalid file type. Allowed types for ${category}: ${allowedTypes.join(', ')}`
      )
    );
  }
};

/**
 * Get allowed MIME types based on file category
 */
function getAllowedMimeTypes(category: string): string[] {
  switch (category) {
    case 'document':
      return FILE_UPLOAD_LIMITS.ALLOWED_DOCUMENT_TYPES as unknown as string[];
    case 'resume':
      return FILE_UPLOAD_LIMITS.ALLOWED_RESUME_TYPES as unknown as string[];
    case 'photo':
      return FILE_UPLOAD_LIMITS.ALLOWED_PHOTO_TYPES as unknown as string[];
    default:
      return FILE_UPLOAD_LIMITS.ALLOWED_DOCUMENT_TYPES as unknown as string[];
  }
}

/**
 * Get size limit based on file category
 */
function getSizeLimit(category: string): number {
  switch (category) {
    case 'document':
      return FILE_UPLOAD_LIMITS.DOCUMENT_MAX_SIZE;
    case 'resume':
      return FILE_UPLOAD_LIMITS.RESUME_MAX_SIZE;
    case 'photo':
      return FILE_UPLOAD_LIMITS.PHOTO_MAX_SIZE;
    default:
      return FILE_UPLOAD_LIMITS.DOCUMENT_MAX_SIZE;
  }
}

/**
 * Create Multer upload middleware with dynamic size limits
 */
export const createUploadMiddleware = (category: string = 'document') => {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: getSizeLimit(category),
      files: 1, // Only one file at a time
    },
  }).single('file');
};

/**
 * Default upload middleware for documents
 */
export const uploadDocument = createUploadMiddleware('document');

/**
 * Upload middleware for resumes
 */
export const uploadResume = createUploadMiddleware('resume');

/**
 * Upload middleware for photos
 */
export const uploadPhoto = createUploadMiddleware('photo');

/**
 * Error handler for Multer errors
 */
export function handleMulterError(error: any, req: Request, res: any, next: any) {
  if (error instanceof multer.MulterError) {
    // Multer-specific errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      const category = req.body.category || 'document';
      const limitMB = getSizeLimit(category) / (1024 * 1024);
      
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          `File size exceeds limit of ${limitMB}MB for ${category}`,
          [{ field: 'file', message: `Maximum file size is ${limitMB}MB` }]
        )
      );
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Unexpected field name for file upload',
          [{ field: 'file', message: 'Use "file" as the field name for file uploads' }]
        )
      );
    }
    
    return res.status(400).json(
      errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        'File upload error',
        [{ message: error.message }]
      )
    );
  }
  
  // Other errors (like file type validation)
  if (error.message) {
    return res.status(400).json(
      errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        error.message,
        [{ field: 'file', message: error.message }]
      )
    );
  }
  
  // Pass to next error handler
  next(error);
}
