/**
 * TPO Admin Controller
 * 
 * Handles all TPO admin operations:
 * - Recruiter management (3 endpoints)
 * - Job management (3 endpoints)
 * - Application management (3 endpoints)
 * - Dashboard (1 endpoint)
 */

import { Request, Response } from 'express';
import { errorResponse, successResponse } from '../utils/response.util';
import { ERROR_CODES } from 'placement-system-shared';
import {
  approvalSchema,
  rejectionSchema,
  paginationSchema
} from '../validators/tpo-admin.validator';
import {
  approveRecruiter,
  rejectRecruiter,
  approveJob,
  rejectJob,
  approveApplication,
  rejectApplication,
  getDashboardStats,
  listPendingRecruiters,
  listPendingJobs,
  listPendingApplications
} from '../services/tpo-admin.service';
import log from '../config/logger';

// ============================================
// RECRUITER MANAGEMENT
// ============================================

/**
 * List pending recruiters
 * GET /api/v1/tpo-admin/recruiters/pending
 */
export const getPendingRecruiters = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Parse and validate query parameters
    const query = paginationSchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20
    });
    
    const result = await listPendingRecruiters(query.page, query.limit);
    
    res.json(
      successResponse(
        result,
        'Pending recruiters retrieved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in getPendingRecruiters', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Approve recruiter
 * POST /api/v1/tpo-admin/recruiters/:id/approve
 */
export const approveRecruiterProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user!.id;
    const recruiterId = req.params.id;
    
    // Validate request body
    const validatedData = approvalSchema.parse(req.body);
    
    const recruiter = await approveRecruiter(
      recruiterId,
      adminId,
      validatedData.remarks
    );
    
    res.json(
      successResponse(
        {
          recruiter_id: recruiter.id,
          company_name: recruiter.company_name,
          status: recruiter.status,
          approved_at: recruiter.approved_at,
          approved_by: recruiter.approved_by_id
        },
        'Recruiter approved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    if (error.message === 'Recruiter not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter not found'
        )
      );
      return;
    }
    
    if (error.message === 'Recruiter is not pending approval') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in approveRecruiterProfile', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Reject recruiter
 * POST /api/v1/tpo-admin/recruiters/:id/reject
 */
export const rejectRecruiterProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user!.id;
    const recruiterId = req.params.id;
    
    // Validate request body
    const validatedData = rejectionSchema.parse(req.body);
    
    const recruiter = await rejectRecruiter(
      recruiterId,
      adminId,
      validatedData.rejection_reason
    );
    
    res.json(
      successResponse(
        {
          recruiter_id: recruiter.id,
          company_name: recruiter.company_name,
          status: recruiter.status,
          rejection_reason: recruiter.rejection_reason
        },
        'Recruiter rejected successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    if (error.message === 'Recruiter not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter not found'
        )
      );
      return;
    }
    
    if (error.message === 'Recruiter is not pending approval') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in rejectRecruiterProfile', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// JOB MANAGEMENT
// ============================================

/**
 * List pending jobs
 * GET /api/v1/tpo-admin/jobs/pending
 */
export const getPendingJobs = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Parse and validate query parameters
    const query = paginationSchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20
    });
    
    const result = await listPendingJobs(query.page, query.limit);
    
    res.json(
      successResponse(
        result,
        'Pending jobs retrieved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in getPendingJobs', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Approve job
 * POST /api/v1/tpo-admin/jobs/:id/approve
 */
export const approveJobPosting = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user!.id;
    const jobId = req.params.id;
    
    // Validate request body
    const validatedData = approvalSchema.parse(req.body);
    
    const job = await approveJob(
      jobId,
      adminId,
      validatedData.remarks
    );
    
    res.json(
      successResponse(
        {
          job_id: job.id,
          job_posting_number: job.job_posting_number,
          job_title: job.job_title,
          status: job.status,
          approved_at: job.approved_at,
          approved_by: job.approved_by_id
        },
        'Job approved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    if (error.message === 'Job not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (error.message === 'Job is not pending approval' || 
        error.message === 'Recruiter must be approved first') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in approveJobPosting', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Reject job
 * POST /api/v1/tpo-admin/jobs/:id/reject
 */
export const rejectJobPosting = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user!.id;
    const jobId = req.params.id;
    
    // Validate request body
    const validatedData = rejectionSchema.parse(req.body);
    
    const job = await rejectJob(
      jobId,
      adminId,
      validatedData.rejection_reason
    );
    
    res.json(
      successResponse(
        {
          job_id: job.id,
          job_posting_number: job.job_posting_number,
          job_title: job.job_title,
          status: job.status,
          rejection_reason: job.rejection_reason
        },
        'Job rejected successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    if (error.message === 'Job not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (error.message === 'Job is not pending approval') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in rejectJobPosting', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// APPLICATION MANAGEMENT
// ============================================

/**
 * List pending applications
 * GET /api/v1/tpo-admin/applications/pending
 */
export const getPendingApplications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Parse and validate query parameters
    const query = paginationSchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20
    });
    
    const result = await listPendingApplications(query.page, query.limit);
    
    res.json(
      successResponse(
        result,
        'Pending applications retrieved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in getPendingApplications', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Approve application
 * POST /api/v1/tpo-admin/applications/:id/approve
 */
export const approveJobApplication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user!.id;
    const applicationId = req.params.id;
    
    // Validate request body
    const validatedData = approvalSchema.parse(req.body);
    
    const application = await approveApplication(
      applicationId,
      adminId,
      validatedData.remarks
    );
    
    res.json(
      successResponse(
        {
          application_id: application.application_id,
          tpo_approved: application.tpo_approved,
          approved_at: application.tpo_approved_at
        },
        'Application approved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    if (error.message === 'Application not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    if (error.message === 'Application is already approved') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in approveJobApplication', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Reject application
 * POST /api/v1/tpo-admin/applications/:id/reject
 */
export const rejectJobApplication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user!.id;
    const applicationId = req.params.id;
    
    // Validate request body
    const validatedData = rejectionSchema.parse(req.body);
    
    const application = await rejectApplication(
      applicationId,
      adminId,
      validatedData.rejection_reason
    );
    
    res.json(
      successResponse(
        {
          application_id: application.application_id,
          status: application.status,
          tpo_remarks: application.tpo_remarks
        },
        'Application rejected successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    if (error.message === 'Application not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    if (error.message === 'Application is already approved') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in rejectJobApplication', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// DASHBOARD
// ============================================

/**
 * Get dashboard statistics
 * GET /api/v1/tpo-admin/dashboard
 */
export const getDashboard = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const stats = await getDashboardStats();
    
    res.json(
      successResponse(
        stats,
        'Dashboard statistics retrieved successfully'
      )
    );
  } catch (error) {
    log.error('Error in getDashboard', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};
