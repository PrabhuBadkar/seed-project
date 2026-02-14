/**
 * Job Posting Types and DTOs
 */

import { EmploymentType, WorkMode, InterviewMode, JobStatus } from '../enums';

/**
 * Job posting creation DTO
 */
export interface JobPostingCreateDTO {
  job_title: string;
  employment_type: EmploymentType;
}

/**
 * Job details DTO (Step 1)
 */
export interface JobDetailsDTO {
  job_title: string;
  employment_type: EmploymentType;
  job_description: string;
  key_responsibilities?: string;
  required_qualifications?: string;
  required_experience?: string;
}

/**
 * Job skills DTO (Step 2)
 */
export interface JobSkillsDTO {
  required_skills: string[];
  preferred_skills: string[];
}

/**
 * Job location DTO (Step 3)
 */
export interface JobLocationDTO {
  work_mode: WorkMode;
  work_city?: string;
  work_state?: string;
  work_country?: string;
}

/**
 * Job eligibility DTO (Step 4)
 */
export interface JobEligibilityDTO {
  min_ssc_percentage?: number;
  min_hsc_percentage?: number;
  min_cgpa?: number;
  max_backlogs?: number;
  allowed_branches: string[]; // Department IDs
  graduation_years: number[];
  eligible_degrees: string[];
}

/**
 * Job compensation DTO (Step 5)
 */
export interface JobCompensationDTO {
  total_ctc: number;
  base_salary?: number;
  variable_pay?: number;
  benefits_allowances?: string;
  joining_bonus?: number;
}

/**
 * Selection round interface
 */
export interface SelectionRound {
  round_number: number;
  round_name: string;
  description?: string;
}

/**
 * Job selection process DTO (Step 6)
 */
export interface JobSelectionProcessDTO {
  total_rounds: number;
  round_details: SelectionRound[];
  expected_timeline?: string;
  interview_mode?: InterviewMode;
}

/**
 * Job bond details DTO (Step 7)
 */
export interface JobBondDetailsDTO {
  has_bond: boolean;
  bond_duration_months?: number;
  bond_amount?: number;
  bond_terms?: string;
  notice_period?: string;
}

/**
 * Job application settings DTO (Step 8)
 */
export interface JobApplicationSettingsDTO {
  number_of_openings: number;
  application_deadline: string; // ISO date string
  auto_close: boolean;
  additional_instructions?: string;
}

/**
 * Job posting response
 */
export interface JobPostingResponse {
  id: string;
  job_posting_number: string;
  recruiter_id: string;
  job_title: string;
  employment_type: EmploymentType;
  job_description: string;
  key_responsibilities?: string;
  required_qualifications?: string;
  required_experience?: string;
  required_skills: string[];
  preferred_skills: string[];
  work_mode: WorkMode;
  work_city?: string;
  work_state?: string;
  work_country?: string;
  min_ssc_percentage?: number;
  min_hsc_percentage?: number;
  min_cgpa?: number;
  max_backlogs?: number;
  allowed_branches: string[];
  graduation_years: number[];
  eligible_degrees: string[];
  total_ctc: number;
  base_salary?: number;
  variable_pay?: number;
  benefits_allowances?: string;
  joining_bonus?: number;
  total_rounds: number;
  round_details: SelectionRound[];
  expected_timeline?: string;
  interview_mode?: InterviewMode;
  has_bond: boolean;
  bond_duration_months?: number;
  bond_amount?: number;
  bond_terms?: string;
  notice_period?: string;
  number_of_openings: number;
  application_deadline: string;
  auto_close: boolean;
  additional_instructions?: string;
  status: JobStatus;
  rejection_reason?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Job approval request
 */
export interface JobApprovalRequest {
  jobId: string;
  approved: boolean;
  rejection_reason?: string;
}

/**
 * Job eligibility check response
 */
export interface JobEligibilityCheckResponse {
  eligible: boolean;
  reason?: string;
  details?: {
    cgpa_check: boolean;
    branch_check: boolean;
    graduation_year_check: boolean;
    backlogs_check: boolean;
    placement_check: boolean;
    already_applied: boolean;
  };
}
