/**
 * File Storage Service
 * 
 * Handle file storage and retrieval using BYTEA in PostgreSQL
 */

import prisma from '../config/database';
import { UserType } from 'placement-system-shared';
import log from '../config/logger';

/**
 * Upload file to database
 * @param buffer - File buffer from memory storage
 * @param filename - Original filename
 * @param mimetype - File MIME type
 * @param userId - User ID who uploaded the file
 * @param userType - User type (STUDENT, RECRUITER, etc.)
 * @param category - File category (document, resume, photo)
 * @returns File ID
 */
export async function uploadFile(
  buffer: Buffer,
  filename: string,
  mimetype: string,
  userId: string,
  userType: UserType,
  category: string = 'document'
): Promise<string> {
  try {
    const file = await prisma.file.create({
      data: {
        filename,
        mimetype,
        size: buffer.length,
        data: buffer,
        uploaded_by: userId,
        user_type: userType,
        category,
      },
    });

    log.info('File uploaded successfully:', {
      fileId: file.id,
      filename,
      size: buffer.length,
      userId,
      category,
    });

    return file.id;
  } catch (error: any) {
    log.error('Error uploading file:', {
      error: error.message,
      filename,
      userId,
    });
    throw new Error('Failed to upload file to database');
  }
}

/**
 * Download file from database
 * @param fileId - File ID
 * @param userId - User ID requesting the file
 * @param userType - User type
 * @returns File data with metadata
 */
export async function downloadFile(
  fileId: string,
  userId: string,
  userType: UserType
): Promise<{
  buffer: Buffer;
  filename: string;
  mimetype: string;
  size: number;
} | null> {
  try {
    // Find file
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      log.warn('File not found:', { fileId, userId });
      return null;
    }

    // Check access permissions
    const hasAccess = await validateFileAccess(fileId, userId, userType);
    if (!hasAccess) {
      log.warn('Access denied to file:', { fileId, userId, userType });
      return null;
    }

    log.info('File downloaded:', {
      fileId,
      filename: file.filename,
      userId,
    });

    return {
      buffer: file.data,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    };
  } catch (error: any) {
    log.error('Error downloading file:', {
      error: error.message,
      fileId,
      userId,
    });
    throw new Error('Failed to download file from database');
  }
}

/**
 * Delete file from database
 * @param fileId - File ID
 * @param userId - User ID requesting deletion
 * @param userType - User type
 * @returns True if deleted successfully
 */
export async function deleteFile(
  fileId: string,
  userId: string,
  userType: UserType
): Promise<boolean> {
  try {
    // Find file
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      log.warn('File not found for deletion:', { fileId, userId });
      return false;
    }

    // Check if user is the owner or has admin privileges
    const canDelete =
      file.uploaded_by === userId ||
      userType === UserType.TPO_ADMIN;

    if (!canDelete) {
      log.warn('User not authorized to delete file:', {
        fileId,
        userId,
        ownerId: file.uploaded_by,
      });
      return false;
    }

    // Delete file
    await prisma.file.delete({
      where: { id: fileId },
    });

    log.info('File deleted successfully:', {
      fileId,
      filename: file.filename,
      userId,
    });

    return true;
  } catch (error: any) {
    log.error('Error deleting file:', {
      error: error.message,
      fileId,
      userId,
    });
    throw new Error('Failed to delete file from database');
  }
}

/**
 * Validate if user has access to a file
 * @param fileId - File ID
 * @param userId - User ID
 * @param userType - User type
 * @returns True if user has access
 */
export async function validateFileAccess(
  fileId: string,
  userId: string,
  userType: UserType
): Promise<boolean> {
  try {
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      return false;
    }

    // Owner always has access
    if (file.uploaded_by === userId) {
      return true;
    }

    // TPO Admin has access to all files
    if (userType === UserType.TPO_ADMIN) {
      return true;
    }

    // TPO Dept has access to student files in their department
    if (userType === UserType.TPO_DEPT && file.user_type === UserType.STUDENT) {
      // Get TPO Dept's department
      const tpoDept = await prisma.tPODept.findUnique({
        where: { id: userId },
        select: { department_id: true },
      });

      if (!tpoDept) {
        return false;
      }

      // Get student's department
      const student = await prisma.student.findUnique({
        where: { id: file.uploaded_by },
        select: { department_id: true },
      });

      if (!student) {
        return false;
      }

      // Check if same department
      return tpoDept.department_id === student.department_id;
    }

    // No access
    return false;
  } catch (error: any) {
    log.error('Error validating file access:', {
      error: error.message,
      fileId,
      userId,
    });
    return false;
  }
}

/**
 * Get file metadata without downloading
 * @param fileId - File ID
 * @returns File metadata
 */
export async function getFileMetadata(fileId: string): Promise<{
  id: string;
  filename: string;
  mimetype: string;
  size: number;
  category: string;
  uploadedBy: string;
  uploadedAt: Date;
} | null> {
  try {
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      select: {
        id: true,
        filename: true,
        mimetype: true,
        size: true,
        category: true,
        uploaded_by: true,
        created_at: true,
      },
    });

    if (!file) {
      return null;
    }

    return {
      id: file.id,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      category: file.category,
      uploadedBy: file.uploaded_by,
      uploadedAt: file.created_at,
    };
  } catch (error: any) {
    log.error('Error getting file metadata:', {
      error: error.message,
      fileId,
    });
    return null;
  }
}

/**
 * Get all files uploaded by a user
 * @param userId - User ID
 * @param category - Optional category filter
 * @returns List of file metadata
 */
export async function getUserFiles(
  userId: string,
  category?: string
): Promise<Array<{
  id: string;
  filename: string;
  mimetype: string;
  size: number;
  category: string;
  uploadedAt: Date;
}>> {
  try {
    const files = await prisma.file.findMany({
      where: {
        uploaded_by: userId,
        ...(category && { category }),
      },
      select: {
        id: true,
        filename: true,
        mimetype: true,
        size: true,
        category: true,
        created_at: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return files.map((file) => ({
      id: file.id,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      category: file.category,
      uploadedAt: file.created_at,
    }));
  } catch (error: any) {
    log.error('Error getting user files:', {
      error: error.message,
      userId,
    });
    return [];
  }
}
