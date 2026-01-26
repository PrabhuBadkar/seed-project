/**
 * File Routes
 * 
 * Handle file upload, download, and deletion
 */

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { fileUploadRateLimiter } from '../middleware/rate-limit.middleware';
import { createUploadMiddleware, handleMulterError } from '../middleware/upload.middleware';
import {
  uploadFile,
  downloadFile,
  deleteFile,
  getFileMetadata,
  getUserFiles,
} from '../services/file-storage.service';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.util';
import { UserType } from 'placement-system-shared';
import log from '../config/logger';

const router = Router();

/**
 * Upload file
 * POST /api/v1/files/upload
 */
router.post(
  '/upload',
  authenticate,
  fileUploadRateLimiter,
  (req: Request, res: Response, next: NextFunction) => {
    // Get category from request body (before multer processes it)
    const category = req.body.category || 'document';
    const uploadMiddleware = createUploadMiddleware(category);
    uploadMiddleware(req, res, (err) => {
      if (err) {
        return handleMulterError(err, req, res, next);
      }
      next();
    });
  },
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Check if file was uploaded
      if (!req.file) {
        res.status(400).json(
          errorResponse(
            ErrorCodes.VALIDATION_ERROR,
            'No file uploaded',
            [{ field: 'file', message: 'Please provide a file to upload' }]
          )
        );
        return;
      }

      const { buffer, originalname, mimetype } = req.file;
      const userId = req.user!.id;
      const userType = req.user!.role as UserType;
      const category = req.body.category || 'document';

      // Upload file to database
      const fileId = await uploadFile(
        buffer,
        originalname,
        mimetype,
        userId,
        userType,
        category
      );

      log.info('File uploaded via API:', {
        fileId,
        filename: originalname,
        size: buffer.length,
        userId,
        category,
      });

      res.status(201).json(
        successResponse(
          {
            fileId,
            filename: originalname,
            size: buffer.length,
            mimetype,
            category,
          },
          'File uploaded successfully'
        )
      );
    } catch (error: any) {
      log.error('File upload error:', { error: error.message });
      next(error);
    }
  }
);

/**
 * Download file
 * GET /api/v1/files/:id
 */
router.get(
  '/:id',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const fileId = req.params.id;
      const userId = req.user!.id;
      const userType = req.user!.role as UserType;

      // Download file from database
      const file = await downloadFile(fileId, userId, userType);

      if (!file) {
        res.status(404).json(
          errorResponse(
            ErrorCodes.RESOURCE_NOT_FOUND,
            'File not found or access denied'
          )
        );
        return;
      }

      // Set response headers
      res.setHeader('Content-Type', file.mimetype);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(file.filename)}"`
      );
      res.setHeader('Content-Length', file.size);

      // Send file buffer
      res.send(file.buffer);

      log.info('File downloaded via API:', {
        fileId,
        filename: file.filename,
        userId,
      });
    } catch (error: any) {
      log.error('File download error:', { error: error.message });
      next(error);
    }
  }
);

/**
 * Delete file
 * DELETE /api/v1/files/:id
 */
router.delete(
  '/:id',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const fileId = req.params.id;
      const userId = req.user!.id;
      const userType = req.user!.role as UserType;

      // Delete file from database
      const deleted = await deleteFile(fileId, userId, userType);

      if (!deleted) {
        res.status(404).json(
          errorResponse(
            ErrorCodes.RESOURCE_NOT_FOUND,
            'File not found or you do not have permission to delete it'
          )
        );
        return;
      }

      log.info('File deleted via API:', {
        fileId,
        userId,
      });

      res.status(200).json(
        successResponse(null, 'File deleted successfully')
      );
    } catch (error: any) {
      log.error('File deletion error:', { error: error.message });
      next(error);
    }
  }
);

/**
 * Get file metadata
 * GET /api/v1/files/:id/metadata
 */
router.get(
  '/:id/metadata',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const fileId = req.params.id;

      // Get file metadata
      const metadata = await getFileMetadata(fileId);

      if (!metadata) {
        res.status(404).json(
          errorResponse(
            ErrorCodes.RESOURCE_NOT_FOUND,
            'File not found'
          )
        );
        return;
      }

      res.status(200).json(
        successResponse(metadata, 'File metadata retrieved successfully')
      );
    } catch (error: any) {
      log.error('Get file metadata error:', { error: error.message });
      next(error);
    }
  }
);

/**
 * Get user's files
 * GET /api/v1/files/my-files
 */
router.get(
  '/my-files',
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const category = req.query.category as string | undefined;

      // Get user's files
      const files = await getUserFiles(userId, category);

      res.status(200).json(
        successResponse(
          {
            files,
            count: files.length,
          },
          'Files retrieved successfully'
        )
      );
    } catch (error: any) {
      log.error('Get user files error:', { error: error.message });
      next(error);
    }
  }
);

export default router;
