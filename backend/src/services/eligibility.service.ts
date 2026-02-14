/**
 * Eligibility Service
 * 
 * Handles eligibility checking for job applications
 */

import { PrismaClient, Student, JobPosting } from '@prisma/client';
import log from '../config/logger';

const prisma = new PrismaClient();

/**
 * Eligibility check result interface
 */
export interface EligibilityResult {
  is_eligible: boolean;
  eligibility_details: {
    cgpa_check: { required: number; current: number; passed: boolean };
    backlogs_check: { max_allowed: number; current: number; passed: boolean };
    branch_check: { allowed: string[]; current: string; passed: boolean };
    year_check: { allowed: number[]; current: number; passed: boolean };
    degree_check: { allowed: string[]; current: string; passed: boolean };
  };
  can_apply: boolean;
  reasons: string[];
}

/**
 * Checks if a student is eligible for a job
 * 
 * @param studentId - Student ID
 * @param jobId - Job ID
 * @returns Promise<EligibilityResult> - Eligibility result
 */
export async function checkEligibility(
  studentId: string,
  jobId: string
): Promise<EligibilityResult> {
  try {
    // Fetch student and job details
    const [student, job] = await Promise.all([
      prisma.student.findUnique({
        where: { id: studentId },
        include: {
          education: true,
          department: true
        }
      }),
      prisma.jobPosting.findUnique({
        where: { id: jobId },
        select: {
          id: true,
          job_title: true,
          min_cgpa: true,
          max_backlogs: true,
          allowed_branches: true,
          graduation_years: true,
          eligible_degrees: true,
          min_ssc_percentage: true,
          min_hsc_percentage: true
        }
      })
    ]);
    
    if (!student) {
      throw new Error('Student not found');
    }
    
    if (!job) {
      throw new Error('Job not found');
    }
    
    const reasons: string[] = [];
    
    // CGPA check
    const cgpaCheck = {
      required: job.min_cgpa || 0,
      current: student.education?.current_cgpa || 0,
      passed: (student.education?.current_cgpa || 0) >= (job.min_cgpa || 0)
    };
    if (!cgpaCheck.passed) {
      reasons.push(`CGPA ${cgpaCheck.current} is below required ${cgpaCheck.required}`);
    }
    
    // Backlogs check
    const backlogsCheck = {
      max_allowed: job.max_backlogs || 0,
      current: student.education?.current_backlogs || 0,
      passed: (student.education?.current_backlogs || 0) <= (job.max_backlogs || 0)
    };
    if (!backlogsCheck.passed) {
      reasons.push(`Current backlogs ${backlogsCheck.current} exceed maximum ${backlogsCheck.max_allowed}`);
    }
    
    // Branch check
    const branchCheck = {
      allowed: job.allowed_branches || [],
      current: student.department?.code || '',
      passed: (job.allowed_branches || []).includes(student.department?.code || '')
    };
    if (!branchCheck.passed) {
      reasons.push(`Branch ${branchCheck.current} not in allowed branches`);
    }
    
    // Year check
    const yearCheck = {
      allowed: job.graduation_years || [],
      current: student.expected_year_of_passing || 0,
      passed: (job.graduation_years || []).includes(student.expected_year_of_passing || 0)
    };
    if (!yearCheck.passed) {
      reasons.push(`Graduation year ${yearCheck.current} not eligible`);
    }
    
    // Degree check
    const degreeCheck = {
      allowed: job.eligible_degrees || [],
      current: student.degree || '',
      passed: (job.eligible_degrees || []).includes(student.degree || '')
    };
    if (!degreeCheck.passed) {
      reasons.push(`Degree ${degreeCheck.current} not eligible`);
    }
    
    // SSC percentage check (if specified)
    if (job.min_ssc_percentage && student.education?.ssc_percentage) {
      if (student.education.ssc_percentage < job.min_ssc_percentage) {
        reasons.push(`SSC percentage ${student.education.ssc_percentage} is below required ${job.min_ssc_percentage}`);
      }
    }
    
    // HSC percentage check (if specified)
    if (job.min_hsc_percentage && student.education?.hsc_percentage) {
      if (student.education.hsc_percentage < job.min_hsc_percentage) {
        reasons.push(`HSC percentage ${student.education.hsc_percentage} is below required ${job.min_hsc_percentage}`);
      }
    }
    
    const isEligible = cgpaCheck.passed && 
                       backlogsCheck.passed && 
                       branchCheck.passed && 
                       yearCheck.passed && 
                       degreeCheck.passed;
    
    const result: EligibilityResult = {
      is_eligible: isEligible,
      eligibility_details: {
        cgpa_check: cgpaCheck,
        backlogs_check: backlogsCheck,
        branch_check: branchCheck,
        year_check: yearCheck,
        degree_check: degreeCheck
      },
      can_apply: isEligible,
      reasons
    };
    
    log.info('Eligibility checked', {
      student_id: studentId,
      job_id: jobId,
      is_eligible: isEligible,
      reasons: reasons.length > 0 ? reasons : 'All checks passed'
    });
    
    return result;
  } catch (error) {
    log.error('Error checking eligibility', { error, studentId, jobId });
    throw error;
  }
}

/**
 * Synchronous eligibility check (for use in loops)
 * 
 * @param student - Student object with education and department
 * @param job - Job posting object
 * @returns boolean - True if eligible
 */
export function checkEligibilitySync(
  student: any,
  job: any
): boolean {
  const cgpaPassed = (student.education?.current_cgpa || 0) >= (job.min_cgpa || 0);
  const backlogsPassed = (student.education?.current_backlogs || 0) <= (job.max_backlogs || 0);
  const branchPassed = (job.allowed_branches || []).includes(student.department?.code || '');
  const yearPassed = (job.graduation_years || []).includes(student.expected_year_of_passing || 0);
  const degreePassed = (job.eligible_degrees || []).includes(student.degree || '');
  
  return cgpaPassed && backlogsPassed && branchPassed && yearPassed && degreePassed;
}

/**
 * Checks if student has already applied to a job
 * 
 * @param studentId - Student ID
 * @param jobId - Job ID
 * @returns Promise<boolean> - True if already applied
 */
export async function hasAlreadyApplied(
  studentId: string,
  jobId: string
): Promise<boolean> {
  const existing = await prisma.jobApplication.findFirst({
    where: {
      student_id: studentId,
      job_id: jobId,
      deleted_at: null
    }
  });
  
  return !!existing;
}

/**
 * Checks if job is accepting applications
 * 
 * @param jobId - Job ID
 * @returns Promise<boolean> - True if accepting applications
 */
export async function isJobAcceptingApplications(jobId: string): Promise<boolean> {
  const job = await prisma.jobPosting.findFirst({
    where: {
      id: jobId,
      status: 'ACTIVE',
      application_deadline: {
        gte: new Date()
      },
      deleted_at: null
    }
  });
  
  return !!job;
}
