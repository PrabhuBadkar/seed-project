/**
 * Student Types and DTOs
 */

import { Gender, Category, SkillCategory, Proficiency, ProjectType, DocumentType, ResumeType } from '../enums';

/**
 * Student registration DTO
 */
export interface StudentRegistrationDTO {
  urn: string;
  email: string;
  password: string;
  mobile: string;
  first_name: string;
  last_name: string;
  department_id: string;
}

/**
 * Student personal details update DTO (Stage 1 - 30%)
 */
export interface StudentPersonalDetailsDTO {
  first_name: string;
  last_name: string;
  father_name: string;
  mother_name: string;
  date_of_birth: string; // ISO date string
  gender: Gender;
  category: Category;
  pwd: boolean;
  address: string;
  mobile: string;
  alternate_mobile?: string;
}

/**
 * Student academic details update DTO (Stage 2 - 30%)
 */
export interface StudentAcademicDetailsDTO {
  department_id: string;
  degree: string;
  year_of_admission: number;
  expected_year_of_passing: number;
  current_year: number;
}

/**
 * Student education details DTO
 */
export interface StudentEducationDTO {
  // SSC Details
  ssc_board?: string;
  ssc_school?: string;
  ssc_year_of_passing?: number;
  ssc_marks?: number;
  ssc_percentage?: number;

  // HSC Details
  hsc_stream?: string;
  hsc_board?: string;
  hsc_school?: string;
  hsc_year_of_passing?: number;
  hsc_marks?: number;
  hsc_percentage?: number;

  // Diploma Details
  diploma_branch?: string;
  diploma_college?: string;
  diploma_year_of_passing?: number;
  diploma_marks?: number;
  diploma_percentage?: number;

  // Current Academic Status
  current_cgpa: number; // Required for eligibility
  current_backlogs: number;
}

/**
 * Student skill DTO
 */
export interface StudentSkillDTO {
  skill_name: string;
  skill_category: SkillCategory;
  proficiency?: Proficiency;
}

/**
 * Student project DTO
 */
export interface StudentProjectDTO {
  title: string;
  description?: string;
  technologies: string[];
  project_type?: ProjectType;
  start_date?: string; // ISO date string
  end_date?: string; // ISO date string
  is_ongoing: boolean;
  team_size?: number;
  role?: string;
  project_url?: string;
  github_url?: string;
  is_sponsored: boolean;
  sponsor_name?: string;
  sponsor_amount?: number;
}

/**
 * Student experience DTO
 */
export interface StudentExperienceDTO {
  company_name: string;
  role: string;
  employment_type?: string;
  start_date: string; // ISO date string
  end_date?: string; // ISO date string
  is_current: boolean;
  location?: string;
  description?: string;
}

/**
 * Student certification DTO
 */
export interface StudentCertificationDTO {
  name: string;
  organization: string;
  issue_date: string; // ISO date string
  expiry_date?: string; // ISO date string
  credential_id?: string;
  credential_url?: string;
}

/**
 * Student profile completion response
 */
export interface StudentProfileCompletion {
  completion: number;
  stages: {
    registration: boolean; // 20%
    personalDetails: boolean; // 30%
    academicDetails: boolean; // 30%
    skillsAndProjects: boolean; // 40%
  };
  missingFields: string[];
}

/**
 * Student profile response
 */
export interface StudentProfileResponse {
  id: string;
  urn: string;
  email: string;
  mobile: string;
  first_name: string;
  last_name: string;
  father_name?: string;
  mother_name?: string;
  date_of_birth?: string;
  gender?: Gender;
  category?: Category;
  pwd: boolean;
  address?: string;
  alternate_mobile?: string;
  profile_photo_url?: string;
  department_id: string;
  degree?: string;
  year_of_admission?: number;
  expected_year_of_passing?: number;
  current_year?: number;
  profile_completion: number;
  is_verified: boolean;
  verified_at?: string;
  is_placed: boolean;
  placed_at?: string;
  placement_company?: string;
  placement_ctc?: number;
  created_at: string;
  updated_at: string;
}
