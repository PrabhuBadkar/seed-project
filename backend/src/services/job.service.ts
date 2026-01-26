/**
 * Job Service
 * 
 * Business logic for job posting operations
 */

import { PrismaClient, JobPosting } from '@prisma/client';
import log from '../config/logger';

const prisma = new PrismaClient();

/**
 * Generates unique job posting number
 * Format: NNN-YYYY (e.g., 001-2024)
 * 
 * @returns Unique job posting number
 */
export async function generateJobPostingNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();
  
  // Get the last job posting number for this year
  const lastJob = await prisma.jobPosting.findFirst({
    where: {
      job_posting_number: {
        endsWith: `-${currentYear}`
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  });
  
  let nextNumber = 1;
  if (lastJob) {
    const lastNumber = parseInt(lastJob.job_posting_number.split('-')[0]);
    nextNumber = lastNumber + 1;
  }
  
  const jobNumber = `${String(nextNumber).padStart(3, '0')}-${currentYear}`;
  
  log.info('Generated job posting number', {
    job_posting_number: jobNumber,
    year: currentYear,
    sequence: nextNumber
  });
  
  return jobNumber;
}

/**
 * Validates if job posting is complete
 * 
 * @param job - Job posting object to validate
 * @returns Array of missing field names
 */
export function validateJobCompletion(job: JobPosting): string[] {
  const missingFields: string[] = [];
  
  // Job details
  if (!job.job_description) missingFields.push('job_description');
  if (!job.employment_type) missingFields.push('employment_type');
  if (!job.required_experience) missingFields.push('required_experience');
  
  // Skills
  if (!job.required_skills || job.required_skills.length === 0) {
    missingFields.push('required_skills');
  }
  
  // Location
  if (!job.work_mode) missingFields.push('work_mode');
  if (job.work_mode !== 'REMOTE' && !job.work_city) {
    missingFields.push('work_city');
  }
  if (job.work_mode !== 'REMOTE' && !job.work_state) {
    missingFields.push('work_state');
  }
  if (!job.work_country) missingFields.push('work_country');
  
  // Eligibility
  if (job.min_cgpa === null || job.min_cgpa === undefined) {
    missingFields.push('min_cgpa');
  }
  if (job.max_backlogs === null || job.max_backlogs === undefined) {
    missingFields.push('max_backlogs');
  }
  if (!job.allowed_branches || job.allowed_branches.length === 0) {
    missingFields.push('allowed_branches');
  }
  if (!job.graduation_years || job.graduation_years.length === 0) {
    missingFields.push('graduation_years');
  }
  if (!job.eligible_degrees || job.eligible_degrees.length === 0) {
    missingFields.push('eligible_degrees');
  }
  
  // Compensation
  if (!job.total_ctc) missingFields.push('total_ctc');
  
  // Selection process
  if (!job.total_rounds) missingFields.push('total_rounds');
  if (!job.round_details) missingFields.push('round_details');
  if (!job.interview_mode) missingFields.push('interview_mode');
  
  // Bond details
  if (job.has_bond === null || job.has_bond === undefined) {
    missingFields.push('has_bond');
  }
  if (!job.notice_period) missingFields.push('notice_period');
  
  // Application settings
  if (!job.number_of_openings) missingFields.push('number_of_openings');
  if (!job.application_deadline) missingFields.push('application_deadline');
  if (job.auto_close === null || job.auto_close === undefined) {
    missingFields.push('auto_close');
  }
  
  return missingFields;
}

/**
 * Verifies that recruiter owns the job
 * 
 * @param recruiterId - Recruiter ID
 * @param jobId - Job ID
 * @returns Job posting if owned by recruiter, null otherwise
 */
export async function verifyRecruiterOwnership(
  recruiterId: string,
  jobId: string
): Promise<JobPosting | null> {
  const job = await prisma.jobPosting.findFirst({
    where: {
      id: jobId,
      recruiter_id: recruiterId,
      deleted_at: null
    },
    include: {
      recruiter: {
        select: {
          id: true,
          company_name: true,
          status: true
        }
      }
    }
  });
  
  return job;
}

/**
 * Gets job statistics for a recruiter
 * 
 * @param recruiterId - Recruiter ID
 * @returns Job statistics
 */
export async function getJobStatistics(recruiterId: string) {
  const [total, draft, pendingApproval, active, closed, rejected] = await Promise.all([
    prisma.jobPosting.count({
      where: { recruiter_id: recruiterId, deleted_at: null }
    }),
    prisma.jobPosting.count({
      where: { recruiter_id: recruiterId, status: 'DRAFT', deleted_at: null }
    }),
    prisma.jobPosting.count({
      where: { recruiter_id: recruiterId, status: 'PENDING_APPROVAL', deleted_at: null }
    }),
    prisma.jobPosting.count({
      where: { recruiter_id: recruiterId, status: 'ACTIVE', deleted_at: null }
    }),
    prisma.jobPosting.count({
      where: { recruiter_id: recruiterId, status: 'CLOSED', deleted_at: null }
    }),
    prisma.jobPosting.count({
      where: { recruiter_id: recruiterId, status: 'REJECTED', deleted_at: null }
    })
  ]);
  
  return {
    total,
    draft,
    pending_approval: pendingApproval,
    active,
    closed,
    rejected
  };
}

/**
 * Gets application statistics for a recruiter
 * 
 * @param recruiterId - Recruiter ID
 * @returns Application statistics
 */
export async function getApplicationStatistics(recruiterId: string) {
  const applications = await prisma.jobApplication.findMany({
    where: {
      job: {
        recruiter_id: recruiterId
      }
    },
    select: {
      status: true
    }
  });
  
  const stats = {
    total: applications.length,
    pending: 0,
    shortlisted: 0,
    in_progress: 0,
    offered: 0,
    selected: 0,
    rejected: 0,
    withdrawn: 0
  };
  
  applications.forEach(app => {
    switch (app.status) {
      case 'PENDING':
        stats.pending++;
        break;
      case 'SHORTLISTED':
        stats.shortlisted++;
        break;
      case 'IN_PROGRESS':
        stats.in_progress++;
        break;
      case 'OFFERED':
        stats.offered++;
        break;
      case 'SELECTED':
        stats.selected++;
        break;
      case 'REJECTED':
        stats.rejected++;
        break;
      case 'WITHDRAWN':
        stats.withdrawn++;
        break;
    }
  });
  
  return stats;
}

/**
 * Gets recent jobs for a recruiter
 * 
 * @param recruiterId - Recruiter ID
 * @param limit - Number of jobs to return
 * @returns Recent jobs
 */
export async function getRecentJobs(recruiterId: string, limit: number = 5) {
  const jobs = await prisma.jobPosting.findMany({
    where: {
      recruiter_id: recruiterId,
      deleted_at: null
    },
    select: {
      id: true,
      job_posting_number: true,
      job_title: true,
      status: true,
      created_at: true,
      _count: {
        select: {
          applications: true
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    },
    take: limit
  });
  
  return jobs.map(job => ({
    id: job.id,
    job_posting_number: job.job_posting_number,
    job_title: job.job_title,
    status: job.status,
    applications_count: job._count.applications,
    created_at: job.created_at
  }));
}

/**
 * Gets recent applications for a recruiter
 * 
 * @param recruiterId - Recruiter ID
 * @param limit - Number of applications to return
 * @returns Recent applications
 */
export async function getRecentApplications(recruiterId: string, limit: number = 10) {
  const applications = await prisma.jobApplication.findMany({
    where: {
      job: {
        recruiter_id: recruiterId
      }
    },
    select: {
      id: true,
      application_id: true,
      status: true,
      application_date: true,
      student: {
        select: {
          first_name: true,
          last_name: true
        }
      },
      job: {
        select: {
          job_title: true
        }
      }
    },
    orderBy: {
      application_date: 'desc'
    },
    take: limit
  });
  
  return applications.map(app => ({
    id: app.id,
    application_id: app.application_id,
    student_name: `${app.student.first_name} ${app.student.last_name}`,
    job_title: app.job.job_title,
    status: app.status,
    application_date: app.application_date
  }));
}
