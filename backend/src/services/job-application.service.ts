/**
 * Job Application Service
 * 
 * Business logic for job application operations
 */

import { PrismaClient } from '@prisma/client';
import { NotificationType } from 'placement-system-shared';
import { generateApplicationId } from '../utils/application-id.util';
import { checkEligibility, hasAlreadyApplied, isJobAcceptingApplications } from './eligibility.service';
import log from '../config/logger';

const prisma = new PrismaClient();

/**
 * Submits a job application
 * 
 * @param studentId - Student ID
 * @param jobId - Job ID
 * @param resumeId - Resume ID
 * @param coverLetter - Optional cover letter
 * @returns Promise<JobApplication> - Created application
 */
export async function submitApplication(
  studentId: string,
  jobId: string,
  resumeId: string,
  coverLetter?: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get student and job details
    const [student, job] = await Promise.all([
      tx.student.findUnique({
        where: { id: studentId },
        select: {
          id: true,
          first_name: true,
          last_name: true,
          email: true
        }
      }),
      tx.jobPosting.findUnique({
        where: { id: jobId },
        select: {
          id: true,
          job_title: true,
          job_posting_number: true,
          recruiter: {
            select: {
              company_name: true
            }
          }
        }
      })
    ]);
    
    if (!student || !job) {
      throw new Error('Student or job not found');
    }
    
    // 2. Generate application ID
    const applicationId = await generateApplicationId();
    
    // 3. Create application
    const application = await tx.jobApplication.create({
      data: {
        application_id: applicationId,
        student_id: studentId,
        job_id: jobId,
        resume_id: resumeId,
        cover_letter: coverLetter,
        status: 'PENDING',
        current_round: 1,
        tpo_approved: false
      }
    });
    
    // 4. Create initial round
    await tx.applicationRound.create({
      data: {
        application_id: application.id,
        round_number: 1,
        round_name: 'Application Review',
        status: 'PENDING'
      }
    });
    
    // 5. Create notification for TPO
    await tx.notification.create({
      data: {
        user_type: 'TPO_ADMIN',
        type: 'APPLICATION_SUBMITTED',
        title: 'New Job Application',
        message: `${student.first_name} ${student.last_name} applied for ${job.job_title} at ${job.recruiter.company_name}`,
        data: {
          application_id: application.id,
          student_id: studentId,
          job_id: jobId
        },
        channels: ['IN_APP', 'EMAIL'],
        is_read: false
      }
    });
    
    log.info('Application submitted', {
      application_id: application.application_id,
      student_id: studentId,
      job_id: jobId,
      job_title: job.job_title,
      company_name: job.recruiter.company_name
    });
    
    return application;
  });
}

/**
 * Withdraws a job application
 * 
 * @param applicationId - Application ID
 * @param studentId - Student ID (for verification)
 * @returns Promise<JobApplication> - Updated application
 */
export async function withdrawApplication(
  applicationId: string,
  studentId: string
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Get application
    const application = await tx.jobApplication.findFirst({
      where: {
        id: applicationId,
        student_id: studentId,
        deleted_at: null
      },
      include: {
        job: {
          select: {
            job_title: true,
            recruiter: {
              select: {
                company_name: true
              }
            }
          }
        },
        student: {
          select: {
            first_name: true,
            last_name: true
          }
        }
      }
    });
    
    if (!application) {
      throw new Error('Application not found');
    }
    
    // 2. Check if withdrawal is allowed
    if (!['PENDING', 'SHORTLISTED'].includes(application.status)) {
      throw new Error('Can only withdraw PENDING or SHORTLISTED applications');
    }
    
    // 3. Update application status
    const updated = await tx.jobApplication.update({
      where: { id: applicationId },
      data: {
        status: 'WITHDRAWN',
        updated_at: new Date()
      }
    });
    
    // 4. Create notification for TPO
    await tx.notification.create({
      data: {
        user_type: 'TPO_ADMIN',
        type: NotificationType.APPLICATION_WITHDRAWN,
        title: 'Application Withdrawn',
        message: `${application.student.first_name} ${application.student.last_name} withdrew application for ${application.job.job_title}`,
        data: {
          application_id: application.id,
          student_id: studentId,
          job_id: application.job_id
        },
        channels: ['IN_APP'],
        is_read: false
      }
    });
    
    log.info('Application withdrawn', {
      application_id: application.application_id,
      student_id: studentId,
      job_id: application.job_id,
      previous_status: application.status
    });
    
    return updated;
  });
}

/**
 * Gets application statistics for a student
 * 
 * @param studentId - Student ID
 * @returns Promise<object> - Application statistics
 */
export async function getApplicationStatistics(studentId: string) {
  const applications = await prisma.jobApplication.findMany({
    where: {
      student_id: studentId,
      deleted_at: null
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
 * Gets recent applications for a student
 * 
 * @param studentId - Student ID
 * @param limit - Number of applications to return
 * @returns Promise<Array> - Recent applications
 */
export async function getRecentApplications(studentId: string, limit: number = 5) {
  const applications = await prisma.jobApplication.findMany({
    where: {
      student_id: studentId,
      deleted_at: null
    },
    select: {
      id: true,
      application_id: true,
      status: true,
      application_date: true,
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
      application_date: 'desc'
    },
    take: limit
  });
  
  return applications.map(app => ({
    id: app.id,
    application_id: app.application_id,
    job_title: app.job.job_title,
    company_name: app.job.recruiter.company_name,
    status: app.status,
    application_date: app.application_date
  }));
}

/**
 * Verifies resume ownership
 * 
 * @param resumeId - Resume ID
 * @param studentId - Student ID
 * @returns Promise<boolean> - True if student owns the resume
 */
export async function verifyResumeOwnership(
  resumeId: string,
  studentId: string
): Promise<boolean> {
  const resume = await prisma.resume.findFirst({
    where: {
      id: resumeId,
      student_id: studentId
    }
  });
  
  return !!resume;
}
