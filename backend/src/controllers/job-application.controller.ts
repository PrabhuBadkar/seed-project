/**
 * Job Application Controller
 * 
 * Handles all job application operations:
 * - Job discovery (2 endpoints)
 * - Eligibility & Application (3 endpoints)
 * - Application management (3 endpoints)
 */

import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { errorResponse, successResponse } from '../utils/response.util';
import { ERROR_CODES } from 'placement-system-shared';
import {
  jobListingQuerySchema,
  applicationSubmissionSchema,
  applicationListingQuerySchema
} from '../validators/job-application.validator';
import {
  checkEligibility,
  checkEligibilitySync,
  hasAlreadyApplied,
  isJobAcceptingApplications
} from '../services/eligibility.service';
import {
  submitApplication,
  withdrawApplication,
  verifyResumeOwnership
} from '../services/job-application.service';
import log from '../config/logger';

const prisma = new PrismaClient();

// ============================================
// JOB DISCOVERY
// ============================================

/**
 * List available jobs
 * GET /api/v1/student/jobs
 */
export const listJobs = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    
    // Parse and validate query parameters
    const query = jobListingQuerySchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      status: req.query.status,
      min_ctc: req.query.min_ctc ? parseFloat(req.query.min_ctc as string) : undefined,
      max_ctc: req.query.max_ctc ? parseFloat(req.query.max_ctc as string) : undefined,
      work_mode: req.query.work_mode,
      employment_type: req.query.employment_type,
      search: req.query.search
    });
    
    const skip = (query.page - 1) * query.limit;
    
    // Build where clause
    const where: any = {
      status: query.status || 'ACTIVE',
      application_deadline: {
        gte: new Date()
      },
      deleted_at: null
    };
    
    if (query.min_ctc !== undefined) {
      where.total_ctc = { ...where.total_ctc, gte: query.min_ctc };
    }
    
    if (query.max_ctc !== undefined) {
      where.total_ctc = { ...where.total_ctc, lte: query.max_ctc };
    }
    
    if (query.work_mode) {
      where.work_mode = query.work_mode;
    }
    
    if (query.employment_type) {
      where.employment_type = query.employment_type;
    }
    
    if (query.search) {
      where.OR = [
        { job_title: { contains: query.search, mode: 'insensitive' } },
        { job_description: { contains: query.search, mode: 'insensitive' } }
      ];
    }
    
    // Get student details for eligibility check
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        education: true,
        department: true
      }
    });
    
    if (!student) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Student not found'
        )
      );
      return;
    }
    
    // Get jobs and total count
    const [jobs, total] = await Promise.all([
      prisma.jobPosting.findMany({
        where,
        select: {
          id: true,
          job_posting_number: true,
          job_title: true,
          employment_type: true,
          work_mode: true,
          work_city: true,
          work_state: true,
          total_ctc: true,
          min_cgpa: true,
          max_backlogs: true,
          allowed_branches: true,
          graduation_years: true,
          eligible_degrees: true,
          application_deadline: true,
          number_of_openings: true,
          recruiter: {
            select: {
              company_name: true,
              company_logo_url: true
            }
          },
          _count: {
            select: {
              applications: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: query.limit
      }),
      prisma.jobPosting.count({ where })
    ]);
    
    // Check eligibility and application status for each job
    const jobsWithStatus = await Promise.all(
      jobs.map(async (job) => {
        const isEligible = checkEligibilitySync(student, job);
        const hasApplied = await prisma.jobApplication.findFirst({
          where: {
            student_id: studentId,
            job_id: job.id,
            deleted_at: null
          }
        });
        
        return {
          id: job.id,
          job_posting_number: job.job_posting_number,
          job_title: job.job_title,
          company_name: job.recruiter.company_name,
          company_logo_url: job.recruiter.company_logo_url,
          employment_type: job.employment_type,
          work_mode: job.work_mode,
          work_city: job.work_city,
          work_state: job.work_state,
          total_ctc: job.total_ctc,
          min_cgpa: job.min_cgpa,
          application_deadline: job.application_deadline,
          number_of_openings: job.number_of_openings,
          applications_count: job._count.applications,
          is_eligible: isEligible,
          has_applied: !!hasApplied
        };
      })
    );
    
    res.json(
      successResponse(
        {
          jobs: jobsWithStatus,
          pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
          }
        },
        'Jobs retrieved successfully'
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
    
    log.error('Error in listJobs', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * View job details
 * GET /api/v1/student/jobs/:id
 */
export const viewJobDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const jobId = req.params.id;
    
    // Get job details
    const job = await prisma.jobPosting.findFirst({
      where: {
        id: jobId,
        status: 'ACTIVE',
        deleted_at: null
      },
      include: {
        recruiter: {
          select: {
            company_name: true,
            company_website: true,
            company_logo_url: true,
            industry: true,
            company_size: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      }
    });
    
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found or not available'
        )
      );
      return;
    }
    
    // Check eligibility
    const eligibility = await checkEligibility(studentId, jobId);
    
    // Check if already applied
    const hasApplied = await hasAlreadyApplied(studentId, jobId);
    
    const { _count, ...jobData } = job;
    
    res.json(
      successResponse(
        {
          ...jobData,
          company_name: job.recruiter.company_name,
          company_website: job.recruiter.company_website,
          company_logo_url: job.recruiter.company_logo_url,
          industry: job.recruiter.industry,
          company_size: job.recruiter.company_size,
          applications_count: _count.applications,
          is_eligible: eligibility.is_eligible,
          eligibility_details: eligibility.eligibility_details,
          has_applied: hasApplied
        },
        'Job details retrieved successfully'
      )
    );
  } catch (error) {
    log.error('Error in viewJobDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// ELIGIBILITY & APPLICATION
// ============================================

/**
 * Check eligibility for a job
 * POST /api/v1/student/jobs/:id/check-eligibility
 */
export const checkJobEligibility = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const jobId = req.params.id;
    
    // Check if job exists and is active
    const jobExists = await isJobAcceptingApplications(jobId);
    if (!jobExists) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found or not accepting applications'
        )
      );
      return;
    }
    
    // Check eligibility
    const eligibility = await checkEligibility(studentId, jobId);
    
    // Check if already applied
    const hasApplied = await hasAlreadyApplied(studentId, jobId);
    
    res.json(
      successResponse(
        {
          ...eligibility,
          has_applied: hasApplied,
          can_apply: eligibility.is_eligible && !hasApplied
        },
        'Eligibility checked successfully'
      )
    );
  } catch (error) {
    log.error('Error in checkJobEligibility', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Submit job application
 * POST /api/v1/student/jobs/:id/apply
 */
export const applyToJob = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const jobId = req.params.id;
    
    // Validate request body
    const validatedData = applicationSubmissionSchema.parse(req.body);
    
    // Check if job exists and is active
    const jobAccepting = await isJobAcceptingApplications(jobId);
    if (!jobAccepting) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found or not accepting applications'
        )
      );
      return;
    }
    
    // Check if already applied
    const alreadyApplied = await hasAlreadyApplied(studentId, jobId);
    if (alreadyApplied) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'You have already applied to this job'
        )
      );
      return;
    }
    
    // Check eligibility
    const eligibility = await checkEligibility(studentId, jobId);
    if (!eligibility.is_eligible) {
      res.status(403).json(
        errorResponse(
          ERROR_CODES.PERMISSION_DENIED,
          'You are not eligible for this job',
          {
            reasons: eligibility.reasons,
            eligibility_details: eligibility.eligibility_details
          }
        )
      );
      return;
    }
    
    // Verify resume ownership
    const ownsResume = await verifyResumeOwnership(validatedData.resume_id, studentId);
    if (!ownsResume) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Resume not found'
        )
      );
      return;
    }
    
    // Get job details for response
    const job = await prisma.jobPosting.findUnique({
      where: { id: jobId },
      select: {
        job_title: true,
        recruiter: {
          select: {
            company_name: true
          }
        }
      }
    });
    
    // Submit application
    const application = await submitApplication(
      studentId,
      jobId,
      validatedData.resume_id,
      validatedData.cover_letter
    );
    
    res.status(201).json(
      successResponse(
        {
          application_id: application.application_id,
          job_title: job?.job_title,
          company_name: job?.recruiter.company_name,
          status: application.status,
          application_date: application.application_date,
          message: 'Application submitted successfully. Pending TPO approval.'
        },
        'Application submitted successfully'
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
    
    log.error('Error in applyToJob', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * List my applications
 * GET /api/v1/student/applications
 */
export const listMyApplications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    
    // Parse and validate query parameters
    const query = applicationListingQuerySchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      status: req.query.status,
      sort_by: req.query.sort_by || 'application_date',
      order: req.query.order || 'desc'
    });
    
    const skip = (query.page - 1) * query.limit;
    
    // Build where clause
    const where: any = {
      student_id: studentId,
      deleted_at: null
    };
    
    if (query.status) {
      where.status = query.status;
    }
    
    // Determine sort field
    let orderBy: any = {};
    if (query.sort_by === 'company_name') {
      orderBy = {
        job: {
          recruiter: {
            company_name: query.order
          }
        }
      };
    } else if (query.sort_by === 'job_title') {
      orderBy = {
        job: {
          job_title: query.order
        }
      };
    } else {
      orderBy = {
        [query.sort_by]: query.order
      };
    }
    
    // Get applications and total count
    const [applications, total] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        select: {
          id: true,
          application_id: true,
          status: true,
          current_round: true,
          application_date: true,
          tpo_approved: true,
          job: {
            select: {
              job_title: true,
              job_posting_number: true,
              employment_type: true,
              total_ctc: true,
              recruiter: {
                select: {
                  company_name: true,
                  company_logo_url: true
                }
              }
            }
          }
        },
        orderBy,
        skip,
        take: query.limit
      }),
      prisma.jobApplication.count({ where })
    ]);
    
    res.json(
      successResponse(
        {
          applications: applications.map(app => ({
            id: app.id,
            application_id: app.application_id,
            job_title: app.job.job_title,
            job_posting_number: app.job.job_posting_number,
            company_name: app.job.recruiter.company_name,
            company_logo_url: app.job.recruiter.company_logo_url,
            employment_type: app.job.employment_type,
            total_ctc: app.job.total_ctc,
            status: app.status,
            current_round: app.current_round,
            application_date: app.application_date,
            tpo_approved: app.tpo_approved
          })),
          pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
          }
        },
        'Applications retrieved successfully'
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
    
    log.error('Error in listMyApplications', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// APPLICATION MANAGEMENT
// ============================================

/**
 * Get application details
 * GET /api/v1/student/applications/:id
 */
export const getApplicationDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const applicationId = req.params.id;
    
    // Get application
    const application = await prisma.jobApplication.findFirst({
      where: {
        id: applicationId,
        student_id: studentId,
        deleted_at: null
      },
      include: {
        job: {
          select: {
            job_title: true,
            job_posting_number: true,
            job_description: true,
            employment_type: true,
            work_mode: true,
            work_city: true,
            total_ctc: true,
            application_deadline: true,
            recruiter: {
              select: {
                company_name: true,
                company_website: true,
                company_logo_url: true
              }
            }
          }
        },
        resume: {
          select: {
            id: true,
            file_name: true,
            file_url: true
          }
        }
      }
    });
    
    if (!application) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    res.json(
      successResponse(
        application,
        'Application details retrieved successfully'
      )
    );
  } catch (error) {
    log.error('Error in getApplicationDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Get application round status
 * GET /api/v1/student/applications/:id/rounds
 */
export const getApplicationRounds = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const applicationId = req.params.id;
    
    // Verify application ownership
    const application = await prisma.jobApplication.findFirst({
      where: {
        id: applicationId,
        student_id: studentId,
        deleted_at: null
      }
    });
    
    if (!application) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    // Get rounds
    const rounds = await prisma.applicationRound.findMany({
      where: {
        application_id: applicationId
      },
      orderBy: {
        round_number: 'asc'
      }
    });
    
    res.json(
      successResponse(
        {
          application_id: application.application_id,
          current_round: application.current_round,
          rounds
        },
        'Application rounds retrieved successfully'
      )
    );
  } catch (error) {
    log.error('Error in getApplicationRounds', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Withdraw application
 * DELETE /api/v1/student/applications/:id
 */
export const withdrawJobApplication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const applicationId = req.params.id;
    
    // Withdraw application
    const application = await withdrawApplication(applicationId, studentId);
    
    res.json(
      successResponse(
        {
          application_id: application.application_id,
          status: application.status,
          withdrawn_at: application.updated_at
        },
        'Application withdrawn successfully'
      )
    );
  } catch (error: any) {
    if (error.message === 'Application not found') {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    if (error.message.includes('Can only withdraw')) {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          error.message
        )
      );
      return;
    }
    
    log.error('Error in withdrawJobApplication', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};
