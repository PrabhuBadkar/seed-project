/**
 * Recruiter Types and DTOs
 */

import { CompanySize, RecruiterStatus } from '../enums';

/**
 * Recruiter registration DTO
 */
export interface RecruiterRegistrationDTO {
  email: string;
  password: string;
  company_name: string;
}

/**
 * Recruiter company details DTO (Step 1)
 */
export interface RecruiterCompanyDetailsDTO {
  company_name: string;
  company_website?: string;
  industry?: string;
  company_size?: CompanySize;
  headquarters_city?: string;
  headquarters_state?: string;
  headquarters_country?: string;
  year_established?: number;
}

/**
 * Recruiter legal details DTO (Step 2)
 */
export interface RecruiterLegalDetailsDTO {
  gst_number?: string;
  cin_number?: string;
  pan_number?: string;
}

/**
 * Recruiter POC details DTO (Step 3)
 */
export interface RecruiterPOCDetailsDTO {
  poc_name: string;
  poc_designation: string;
  poc_department?: string;
  poc_mobile: string;
  poc_linkedin?: string;
}

/**
 * Recruiter profile response
 */
export interface RecruiterProfileResponse {
  id: string;
  email: string;
  company_name: string;
  company_website?: string;
  industry?: string;
  company_size?: CompanySize;
  headquarters_city?: string;
  headquarters_state?: string;
  headquarters_country?: string;
  year_established?: number;
  gst_number?: string;
  cin_number?: string;
  pan_number?: string;
  poc_name?: string;
  poc_designation?: string;
  poc_department?: string;
  poc_mobile?: string;
  poc_linkedin?: string;
  company_logo_url?: string;
  status: RecruiterStatus;
  rejection_reason?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Recruiter approval request
 */
export interface RecruiterApprovalRequest {
  recruiterId: string;
  approved: boolean;
  rejection_reason?: string;
}
