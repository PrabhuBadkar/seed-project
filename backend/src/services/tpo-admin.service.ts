/**
 * TPO Admin Service
 * 
 * Business logic for TPO admin operations
 */

import { PrismaClient } from '@prisma/client';
import { NotificationType } from 'placement-system-shared';
import log from '../config/logger';

const prisma = new PrismaClient();

// ============================================
// RECRUITER APPROVAL
// ============================================

/**
 * Approves a recruiter profile
 * 
 * @param recruiterId - Recruiter ID
 * @param adminId - Admin ID
 * @param remarks - Optional approval remarks
 * @returns Promise<Recruiter> - Updated recruiter
 */
export async function approveRecruiter(
  recruiterId: string,
  adminId: string,
  remarks?: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Validate status
    const recruiter = await tx.recruiter.findUnique({
      where: { id: recruiterId }
    });
    
    if (!recruiter) {
      throw new Error('Recruiter not found');
    }
    
    if (recruiter.status !== 'PENDING_APPROVAL') {
      throw new Error('Recruiter is not pending approval');
    }
    
    // 2. Update recruiter status
    const updated = await tx.recruiter.update({
      where: { id: recruiterId },
      data: {
        status: 'APPROVED',
        approved_at: new Date(),
        approved_by_id: adminId
      }
    });
    
    // 3. Create approval action (audit trail)
    await tx.approvalAction.create({
      data: {
        entity_type: 'RECRUITER',
        entity_id: recruiterId,
        action: 'APPROVED',
        remarks: remarks,
        admin_id: adminId
      }
    });
    
    // 4. Create notification for recruiter
    await tx.notification.create({
      data: {
        user_id: recruiterId,
        user_type: 'RECRUITER',
        type: 'RECRUITER_APPROVED',
        title: 'Profile Approved',
        message: 'Your recruiter profile has been approved. You can now post jobs.',
        data: { recruiter_id: recruiterId },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.info('Recruiter approved', {
      recruiter_id: recruiterId,
      company_name: recruiter.company_name,
      admin_id: adminId,
      remarks: remarks
    });
    
    return updated;
  });
}

/**
 * Rejects a recruiter profile
 * 
 * @param recruiterId - Recruiter ID
 * @param adminId - Admin ID
 * @param rejectionReason - Rejection reason
 * @returns Promise<Recruiter> - Updated recruiter
 */
export async function rejectRecruiter(
  recruiterId: string,
  adminId: string,
  rejectionReason: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get recruiter details
    const recruiter = await tx.recruiter.findUnique({
      where: { id: recruiterId }
    });
    
    if (!recruiter) {
      throw new Error('Recruiter not found');
    }
    
    if (recruiter.status !== 'PENDING_APPROVAL') {
      throw new Error('Recruiter is not pending approval');
    }
    
    // 2. Update recruiter status
    const updated = await tx.recruiter.update({
      where: { id: recruiterId },
      data: {
        status: 'REJECTED',
        rejection_reason: rejectionReason
      }
    });
    
    // 3. Create approval action
    await tx.approvalAction.create({
      data: {
        entity_type: 'RECRUITER',
        entity_id: recruiterId,
        action: 'REJECTED',
        remarks: rejectionReason,
        admin_id: adminId
      }
    });
    
    // 4. Notify recruiter
    await tx.notification.create({
      data: {
        user_id: recruiterId,
        user_type: 'RECRUITER',
        type: 'RECRUITER_REJECTED',
        title: 'Profile Rejected',
        message: `Your profile has been rejected. Reason: ${rejectionReason}`,
        data: { recruiter_id: recruiterId, rejection_reason: rejectionReason },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.warn('Recruiter rejected', {
      recruiter_id: recruiterId,
      company_name: recruiter.company_name,
      admin_id: adminId,
      rejection_reason: rejectionReason
    });
    
    return updated;
  });
}

// ============================================
// JOB APPROVAL
// ============================================

/**
 * Approves a job posting
 * 
 * @param jobId - Job ID
 * @param adminId - Admin ID
 * @param remarks - Optional approval remarks
 * @returns Promise<JobPosting> - Updated job
 */
export async function approveJob(
  jobId: string,
  adminId: string,
  remarks?: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get job details
    const job = await tx.jobPosting.findUnique({
      where: { id: jobId },
      include: {
        recruiter: { select: { id: true, status: true, company_name: true } }
      }
    });
    
    if (!job) {
      throw new Error('Job not found');
    }
    
    if (job.status !== 'PENDING_APPROVAL') {
      throw new Error('Job is not pending approval');
    }
    
    if (job.recruiter.status !== 'APPROVED') {
      throw new Error('Recruiter must be approved first');
    }
    
    // 2. Update job status
    const updated = await tx.jobPosting.update({
      where: { id: jobId },
      data: {
        status: 'ACTIVE',
        approved_at: new Date(),
        approved_by_id: adminId
      }
    });
    
    // 3. Create approval action
    await tx.approvalAction.create({
      data: {
        entity_type: 'JOB',
        entity_id: jobId,
        action: 'APPROVED',
        remarks: remarks,
        admin_id: adminId
      }
    });
    
    // 4. Notify recruiter
    await tx.notification.create({
      data: {
        user_id: job.recruiter.id,
        user_type: 'RECRUITER',
        type: 'JOB_APPROVED',
        title: 'Job Posting Approved',
        message: `Your job posting "${job.job_title}" is now active and accepting applications.`,
        data: { job_id: jobId },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.info('Job approved', {
      job_id: jobId,
      job_title: job.job_title,
      recruiter_id: job.recruiter_id,
      admin_id: adminId
    });
    
    return updated;
  });
}

/**
 * Rejects a job posting
 * 
 * @param jobId - Job ID
 * @param adminId - Admin ID
 * @param rejectionReason - Rejection reason
 * @returns Promise<JobPosting> - Updated job
 */
export async function rejectJob(
  jobId: string,
  adminId: string,
  rejectionReason: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get job details
    const job = await tx.jobPosting.findUnique({
      where: { id: jobId },
      include: {
        recruiter: { select: { id: true, company_name: true } }
      }
    });
    
    if (!job) {
      throw new Error('Job not found');
    }
    
    if (job.status !== 'PENDING_APPROVAL') {
      throw new Error('Job is not pending approval');
    }
    
    // 2. Update job status
    const updated = await tx.jobPosting.update({
      where: { id: jobId },
      data: {
        status: 'REJECTED',
        rejection_reason: rejectionReason
      }
    });
    
    // 3. Create approval action
    await tx.approvalAction.create({
      data: {
        entity_type: 'JOB',
        entity_id: jobId,
        action: 'REJECTED',
        remarks: rejectionReason,
        admin_id: adminId
      }
    });
    
    // 4. Notify recruiter
    await tx.notification.create({
      data: {
        user_id: job.recruiter.id,
        user_type: 'RECRUITER',
        type: 'JOB_REJECTED',
        title: 'Job Posting Rejected',
        message: `Your job posting "${job.job_title}" has been rejected. Reason: ${rejectionReason}`,
        data: { job_id: jobId, rejection_reason: rejectionReason },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.warn('Job rejected', {
      job_id: jobId,
      job_title: job.job_title,
      recruiter_id: job.recruiter_id,
      admin_id: adminId,
      rejection_reason: rejectionReason
    });
    
    return updated;
  });
}

// ============================================
// APPLICATION APPROVAL
// ============================================

/**
 * Approves a job application
 * 
 * @param applicationId - Application ID
 * @param adminId - Admin ID
 * @param remarks - Optional approval remarks
 * @returns Promise<JobApplication> - Updated application
 */
export async function approveApplication(
  applicationId: string,
  adminId: string,
  remarks?: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get application details
    const application = await tx.jobApplication.findUnique({
      where: { id: applicationId },
      include: {
        student: { select: { id: true, first_name: true, last_name: true } },
        job: {
          select: {
            job_title: true,
            recruiter: { select: { company_name: true } }
          }
        }
      }
    });
    
    if (!application) {
      throw new Error('Application not found');
    }
    
    if (application.tpo_approved) {
      throw new Error('Application is already approved');
    }
    
    // 2. Update application status
    const updated = await tx.jobApplication.update({
      where: { id: applicationId },
      data: {
        tpo_approved: true,
        tpo_approved_at: new Date(),
        tpo_approved_by_id: adminId,
        tpo_remarks: remarks
      }
    });
    
    // 3. Create approval action
    await tx.approvalAction.create({
      data: {
        entity_type: 'APPLICATION',
        entity_id: applicationId,
        action: 'APPROVED',
        remarks: remarks,
        admin_id: adminId
      }
    });
    
    // 4. Notify student
    await tx.notification.create({
      data: {
        user_id: application.student_id,
        user_type: 'STUDENT',
        type: NotificationType.APPLICATION_TPO_APPROVED,
        title: 'Application Approved',
        message: `Your application for ${application.job.job_title} has been approved and forwarded to the recruiter.`,
        data: { application_id: applicationId },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.info('Application approved', {
      application_id: applicationId,
      student_id: application.student_id,
      job_id: application.job_id,
      admin_id: adminId
    });
    
    return updated;
  });
}

/**
 * Rejects a job application
 * 
 * @param applicationId - Application ID
 * @param adminId - Admin ID
 * @param rejectionReason - Rejection reason
 * @returns Promise<JobApplication> - Updated application
 */
export async function rejectApplication(
  applicationId: string,
  adminId: string,
  rejectionReason: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get application details
    const application = await tx.jobApplication.findUnique({
      where: { id: applicationId },
      include: {
        student: { select: { id: true, first_name: true, last_name: true } },
        job: {
          select: {
            job_title: true,
            recruiter: { select: { company_name: true } }
          }
        }
      }
    });
    
    if (!application) {
      throw new Error('Application not found');
    }
    
    if (application.tpo_approved) {
      throw new Error('Application is already approved');
    }
    
    // 2. Update application status
    const updated = await tx.jobApplication.update({
      where: { id: applicationId },
      data: {
        status: 'REJECTED',
        tpo_remarks: rejectionReason
      }
    });
    
    // 3. Create approval action
    await tx.approvalAction.create({
      data: {
        entity_type: 'APPLICATION',
        entity_id: applicationId,
        action: 'REJECTED',
        remarks: rejectionReason,
        admin_id: adminId
      }
    });
    
    // 4. Notify student
    await tx.notification.create({
      data: {
        user_id: application.student_id,
        user_type: 'STUDENT',
        type: NotificationType.APPLICATION_TPO_REJECTED,
        title: 'Application Not Approved',
        message: `Your application for ${application.job.job_title} was not approved. Reason: ${rejectionReason}`,
        data: { application_id: applicationId, rejection_reason: rejectionReason },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.warn('Application rejected', {
      application_id: applicationId,
      student_id: application.student_id,
      job_id: application.job_id,
      admin_id: adminId,
      rejection_reason: rejectionReason
    });
    
    return updated;
  });
}

// ============================================
// DASHBOARD STATISTICS
// ============================================

/**
 * Gets dashboard statistics
 * 
 * @returns Promise<object> - Dashboard statistics
 */
export async function getDashboardStats() {
  const [
    pendingRecruiters,
    pendingJobs,
    pendingApplications,
    totalRecruiters,
    totalJobs,
    totalApplications,
    activeJobs,
    recentActions
  ] = await Promise.all([
    prisma.recruiter.count({ where: { status: 'PENDING_APPROVAL', deleted_at: null } }),
    prisma.jobPosting.count({ where: { status: 'PENDING_APPROVAL', deleted_at: null } }),
    prisma.jobApplication.count({ where: { tpo_approved: false, deleted_at: null } }),
    prisma.recruiter.count({ where: { deleted_at: null } }),
    prisma.jobPosting.count({ where: { deleted_at: null } }),
    prisma.jobApplication.count({ where: { deleted_at: null } }),
    prisma.jobPosting.count({ where: { status: 'ACTIVE', deleted_at: null } }),
    prisma.approvalAction.findMany({
      take: 10,
      orderBy: { created_at: 'desc' }
    })
  ]);
  
  const approvalRate = totalRecruiters > 0 
    ? parseFloat(((totalRecruiters - pendingRecruiters) / totalRecruiters * 100).toFixed(1))
    : 0;
  
  return {
    pending: {
      recruiters: pendingRecruiters,
      jobs: pendingJobs,
      applications: pendingApplications
    },
    totals: {
      recruiters: totalRecruiters,
      jobs: totalJobs,
      applications: totalApplications,
      active_jobs: activeJobs
    },
    recent_actions: recentActions,
    statistics: {
      approval_rate: approvalRate,
      pending_by_type: {
        recruiters: pendingRecruiters,
        jobs: pendingJobs,
        applications: pendingApplications
      }
    }
  };
}

/**
 * Lists pending recruiters
 * 
 * @param page - Page number
 * @param limit - Items per page
 * @returns Promise<object> - Pending recruiters with pagination
 */
export async function listPendingRecruiters(page: number, limit: number) {
  const skip = (page - 1) * limit;
  
  const [recruiters, total] = await Promise.all([
    prisma.recruiter.findMany({
      where: {
        status: 'PENDING_APPROVAL',
        deleted_at: null
      },
      select: {
        id: true,
        email: true,
        company_name: true,
        industry: true,
        company_size: true,
        poc_name: true,
        poc_mobile: true,
        status: true,
        created_at: true,
        gst_number: true,
        cin_number: true,
        pan_number: true,
        registration_cert_url: true,
        authorization_letter_url: true,
        company_logo_url: true
      },
      orderBy: {
        created_at: 'asc' // Oldest first
      },
      skip,
      take: limit
    }),
    prisma.recruiter.count({
      where: {
        status: 'PENDING_APPROVAL',
        deleted_at: null
      }
    })
  ]);
  
  return {
    recruiters,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Lists pending jobs
 * 
 * @param page - Page number
 * @param limit - Items per page
 * @returns Promise<object> - Pending jobs with pagination
 */
export async function listPendingJobs(page: number, limit: number) {
  const skip = (page - 1) * limit;
  
  const [jobs, total] = await Promise.all([
    prisma.jobPosting.findMany({
      where: {
        status: 'PENDING_APPROVAL',
        deleted_at: null
      },
      select: {
        id: true,
        job_posting_number: true,
        job_title: true,
        employment_type: true,
        total_ctc: true,
        number_of_openings: true,
        application_deadline: true,
        status: true,
        created_at: true,
        recruiter: {
          select: {
            company_name: true,
            company_logo_url: true
          }
        }
      },
      orderBy: {
        created_at: 'asc' // Oldest first
      },
      skip,
      take: limit
    }),
    prisma.jobPosting.count({
      where: {
        status: 'PENDING_APPROVAL',
        deleted_at: null
      }
    })
  ]);
  
  return {
    jobs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Lists pending applications
 * 
 * @param page - Page number
 * @param limit - Items per page
 * @returns Promise<object> - Pending applications with pagination
 */
export async function listPendingApplications(page: number, limit: number) {
  const skip = (page - 1) * limit;
  
  const [applications, total] = await Promise.all([
    prisma.jobApplication.findMany({
      where: {
        tpo_approved: false,
        deleted_at: null
      },
      select: {
        id: true,
        application_id: true,
        status: true,
        application_date: true,
        student: {
          select: {
            first_name: true,
            last_name: true,
            email: true,
            education: {
              select: {
                current_cgpa: true,
                current_backlogs: true
              }
            }
          }
        },
        job: {
          select: {
            job_title: true,
            recruiter: {
              select: {
                company_name: true
              }
            }
          }
        }
      },
      orderBy: {
        application_date: 'asc' // Oldest first
      },
      skip,
      take: limit
    }),
    prisma.jobApplication.count({
      where: {
        tpo_approved: false,
        deleted_at: null
      }
    })
  ]);
  
  return {
    applications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}
