/**
 * Job Application Types and DTOs
 */

import { ApplicationStatus, RoundStatus } from '../enums';

/**
 * Job application creation DTO
 */
export interface JobApplicationCreateDTO {
  job_id: string;
  resume_id: string;
}

/**
 * Application round response
 */
export interface ApplicationRoundResponse {
  id: string;
  application_id: string;
  round_number: number;
  round_name: string;
  status: RoundStatus;
  updated_at: string;
}

/**
 * Job application response
 */
export interface JobApplicationResponse {
  id: string;
  application_id: string;
  student_id: string;
  job_id: string;
  resume_id: string;
  status: ApplicationStatus;
  current_round: number;
  tpo_approved: boolean;
  tpo_approved_at?: string;
  sent_to_recruiter_at?: string;
  application_date: string;
  created_at: string;
  updated_at: string;
  rounds?: ApplicationRoundResponse[];
}

/**
 * Application status update DTO
 */
export interface ApplicationStatusUpdateDTO {
  status: ApplicationStatus;
  notes?: string;
}

/**
 * Application round status update DTO
 */
export interface ApplicationRoundStatusUpdateDTO {
  round_number: number;
  status: RoundStatus;
  notes?: string;
}

/**
 * Application approval request
 */
export interface ApplicationApprovalRequest {
  applicationId: string;
  approved: boolean;
  rejection_reason?: string;
}

/**
 * Application list filters
 */
export interface ApplicationListFilters {
  status?: ApplicationStatus;
  job_id?: string;
  student_id?: string;
  tpo_approved?: boolean;
  from_date?: string;
  to_date?: string;
}
