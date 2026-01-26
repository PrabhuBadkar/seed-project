/**
 * TPO Department Controller
 * 
 * Handles verification-related operations for TPO Department
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClient, NotificationType } from '@prisma/client';
import { successResponse, errorResponse, ErrorCodes, paginatedResponse } from '../utils/response.util';
import log from '../config/logger';
import { createNotification } from '../services/notification.service';
import {
  approveVerificationSchema,
  rejectVerificationSchema,
  paginationSchema,
} from '../validators/verification.validator';
import { ZodError } from 'zod';

const prisma = new PrismaClient();

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get verification request with department authorization
 */
async function getVerificationRequestWithAuth(
  requestId: string,
  tpoDeptId: string
) {
  // Get TPO Dept's department
  const tpoDept = await prisma.tPODept.findUnique({
    where: { id: tpoDeptId },
    select: { 
      department_id: true, 
      name: true,
      department: {
        select: {
          name: true,
          code: true
        }
      }
    }
  });

  if (!tpoDept) {
    return { request: null, tpoDept: null };
  }

  // Get verification request (only from same department)
  const request = await prisma.verificationRequest.findFirst({
    where: {
      id: requestId,
      student: { 
        department_id: tpoDept.department_id 
      }
    },
    include: {
      student: {
        include: { 
          department: true,
          education: true,
          skills: true,
          projects: true
        }
      }
    }
  });

  return { request, tpoDept };
}

// ============================================
// VERIFICATION ENDPOINTS
// ============================================

/**
 * GET /api/v1/tpo-dept/verification/pending
 * List pending verification requests (paginated)
 */
export async function listPendingVerifications(req: Request, res: Response, next: NextFunction) {
  try {
    const tpoDeptId = req.user!.id;

    // Validate pagination params
    const { page, limit } = paginationSchema.parse(req.query);

    // Get TPO Dept's department
    const tpoDept = await prisma.tPODept.findUnique({
      where: { id: tpoDeptId },
      select: { department_id: true }
    });

    if (!tpoDept) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'TPO Department not found')
      );
    }

    // Get total count
    const total = await prisma.verificationRequest.count({
      where: {
        status: 'PENDING',
        student: {
          department_id: tpoDept.department_id
        }
      }
    });

    // Get paginated results
    const verificationRequests = await prisma.verificationRequest.findMany({
      where: {
        status: 'PENDING',
        student: {
          department_id: tpoDept.department_id
        }
      },
      include: {
        student: {
          select: {
            id: true,
            urn: true,
            first_name: true,
            last_name: true,
            email: true,
            profile_completion: true,
            department: {
              select: {
                name: true,
                code: true
              }
            }
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      },
      skip: (page - 1) * limit,
      take: limit
    });

    // Format response
    const data = verificationRequests.map(req => ({
      id: req.id,
      student: {
        id: req.student.id,
        urn: req.student.urn,
        name: `${req.student.first_name} ${req.student.last_name}`,
        email: req.student.email,
        department: req.student.department.name,
        profile_completion: req.student.profile_completion
      },
      created_at: req.created_at
    }));

    const totalPages = Math.ceil(total / limit);

    log.info('Listed pending verifications', {
      tpo_dept_id: tpoDeptId,
      department_id: tpoDept.department_id,
      page,
      limit,
      total
    });

    res.status(200).json(
      paginatedResponse(
        data,
        page,
        limit,
        total,
        'Pending verifications retrieved successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error listing pending verifications:', error);
    next(error);
  }
}

/**
 * GET /api/v1/tpo-dept/verification/:id
 * View verification request details
 */
export async function getVerificationDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const tpoDeptId = req.user!.id;
    const { id } = req.params;

    const { request, tpoDept } = await getVerificationRequestWithAuth(id, tpoDeptId);

    if (!request || !tpoDept) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Verification request not found')
      );
    }

    // Format response (exclude internal_notes from student view)
    const data = {
      id: request.id,
      status: request.status,
      student_id: request.student_id,
      profile_snapshot: request.profile_snapshot,
      created_at: request.created_at,
      updated_at: request.updated_at,
      student: {
        urn: request.student.urn,
        email: request.student.email,
        first_name: request.student.first_name,
        last_name: request.student.last_name,
        profile_completion: request.student.profile_completion,
        department: {
          name: request.student.department.name,
          code: request.student.department.code
        }
      }
    };

    log.info('Viewed verification details', {
      verification_request_id: id,
      tpo_dept_id: tpoDeptId,
      student_id: request.student_id
    });

    res.status(200).json(
      successResponse(data, 'Verification details retrieved successfully')
    );
  } catch (error: any) {
    log.error('Error fetching verification details:', error);
    next(error);
  }
}

/**
 * POST /api/v1/tpo-dept/verification/:id/approve
 * Approve student profile verification
 */
export async function approveVerification(req: Request, res: Response, next: NextFunction) {
  try {
    const tpoDeptId = req.user!.id;
    const { id } = req.params;

    // Validate request body
    const validatedData = approveVerificationSchema.parse(req.body);

    const { request, tpoDept } = await getVerificationRequestWithAuth(id, tpoDeptId);

    if (!request || !tpoDept) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Verification request not found')
      );
    }

    // Check if already processed
    if (request.status !== 'PENDING') {
      return res.status(409).json(
        errorResponse(
          ErrorCodes.RESOURCE_CONFLICT,
          'Verification request has already been processed',
          [{ field: 'status', message: `Current status is ${request.status}. Cannot modify.` }]
        )
      );
    }

    // Perform approval in transaction
    await prisma.$transaction(async (tx) => {
      // 1. Update verification request
      await tx.verificationRequest.update({
        where: { id },
        data: {
          status: 'APPROVED',
          verified_by_id: tpoDeptId,
          verified_at: new Date(),
          internal_notes: validatedData.internal_notes || null
        }
      });

      // 2. Update student
      await tx.student.update({
        where: { id: request.student_id },
        data: {
          is_verified: true,
          verified_at: new Date(),
          verified_by_id: tpoDeptId
        }
      });

      // 3. Create notification
      await createNotification({
        userId: request.student_id,
        userType: 'STUDENT',
        type: NotificationType.VERIFICATION_APPROVED,
        title: 'Profile Verified ✅',
        message: 'Your profile has been verified by the TPO Department. You can now apply to jobs!',
        channels: ['IN_APP', 'EMAIL']
      }, tx);
    });

    log.info('Profile verification approved', {
      verification_request_id: id,
      student_id: request.student_id,
      student_urn: request.student.urn,
      verified_by_id: tpoDeptId,
      verified_by_name: tpoDept.name,
      department: tpoDept.department.name,
      timestamp: new Date().toISOString()
    });

    res.status(200).json(
      successResponse(
        {
          verification_request_id: id,
          student_id: request.student_id,
          status: 'APPROVED',
          verified_at: new Date(),
          verified_by: {
            id: tpoDeptId,
            name: tpoDept.name
          }
        },
        'Profile verified successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error approving verification:', error);
    next(error);
  }
}

/**
 * POST /api/v1/tpo-dept/verification/:id/reject
 * Reject student profile verification
 */
export async function rejectVerification(req: Request, res: Response, next: NextFunction) {
  try {
    const tpoDeptId = req.user!.id;
    const { id } = req.params;

    // Validate request body
    const validatedData = rejectVerificationSchema.parse(req.body);

    const { request, tpoDept } = await getVerificationRequestWithAuth(id, tpoDeptId);

    if (!request || !tpoDept) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Verification request not found')
      );
    }

    // Check if already processed
    if (request.status !== 'PENDING') {
      return res.status(409).json(
        errorResponse(
          ErrorCodes.RESOURCE_CONFLICT,
          'Verification request has already been processed',
          [{ field: 'status', message: `Current status is ${request.status}. Cannot modify.` }]
        )
      );
    }

    // Perform rejection in transaction
    await prisma.$transaction(async (tx) => {
      // 1. Update verification request
      await tx.verificationRequest.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejection_reason: validatedData.rejection_reason,
          verified_by_id: tpoDeptId,
          verified_at: new Date(),
          internal_notes: validatedData.internal_notes || null
        }
      });

      // 2. Create notification
      await createNotification({
        userId: request.student_id,
        userType: 'STUDENT',
        type: NotificationType.VERIFICATION_REJECTED,
        title: 'Profile Verification Rejected ❌',
        message: `Your profile verification was rejected. Reason: ${validatedData.rejection_reason}`,
        data: {
          rejection_reason: validatedData.rejection_reason,
          verification_request_id: id
        },
        channels: ['IN_APP', 'EMAIL']
      }, tx);
    });

    log.info('Profile verification rejected', {
      verification_request_id: id,
      student_id: request.student_id,
      student_urn: request.student.urn,
      verified_by_id: tpoDeptId,
      verified_by_name: tpoDept.name,
      department: tpoDept.department.name,
      rejection_reason: validatedData.rejection_reason,
      timestamp: new Date().toISOString()
    });

    res.status(200).json(
      successResponse(
        {
          verification_request_id: id,
          student_id: request.student_id,
          status: 'REJECTED',
          rejection_reason: validatedData.rejection_reason,
          verified_at: new Date(),
          verified_by: {
            id: tpoDeptId,
            name: tpoDept.name
          }
        },
        'Profile verification rejected'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error rejecting verification:', error);
    next(error);
  }
}
