/**
 * Student Validators
 * 
 * Zod schemas for validating student-related requests
 */

import { z } from 'zod';
import { Gender, Category, SkillCategory, Proficiency, ProjectType } from '@prisma/client';

/**
 * Personal details update validator (Stage 1 - 30%)
 */
export const updatePersonalDetailsSchema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters').max(50),
  last_name: z.string().min(2, 'Last name must be at least 2 characters').max(50),
  father_name: z.string().min(2, 'Father name must be at least 2 characters').max(100),
  mother_name: z.string().min(2, 'Mother name must be at least 2 characters').max(100),
  date_of_birth: z.string().refine((date) => {
    const dob = new Date(date);
    const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365);
    return age >= 16 && age <= 100;
  }, 'Invalid date of birth (age must be between 16 and 100)'),
  gender: z.nativeEnum(Gender),
  category: z.nativeEnum(Category),
  pwd: z.boolean(),
  address: z.string().min(10, 'Address must be at least 10 characters').max(500),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Invalid mobile number'),
  alternate_mobile: z.string().regex(/^[6-9]\d{9}$/, 'Invalid alternate mobile number').optional(),
});

/**
 * Academic details update validator (Stage 2 - 30%)
 */
export const updateAcademicDetailsSchema = z.object({
  department_id: z.string().uuid('Invalid department ID'),
  degree: z.string().min(2, 'Degree must be at least 2 characters').max(100),
  year_of_admission: z.number().int().min(2000).max(new Date().getFullYear()),
  expected_year_of_passing: z.number().int().min(2000).max(2050),
  current_year: z.number().int().min(1).max(5),
}).refine((data) => data.expected_year_of_passing > data.year_of_admission, {
  message: 'Expected year of passing must be after year of admission',
  path: ['expected_year_of_passing'],
});

/**
 * Education details validator
 */
export const addEducationDetailsSchema = z.object({
  // SSC Details
  ssc_board: z.string().max(100).optional(),
  ssc_school: z.string().max(200).optional(),
  ssc_year_of_passing: z.number().int().min(1990).max(new Date().getFullYear()).optional(),
  ssc_marks: z.number().min(0).optional(),
  ssc_percentage: z.number().min(0).max(100).optional(),

  // HSC Details
  hsc_stream: z.string().max(100).optional(),
  hsc_board: z.string().max(100).optional(),
  hsc_school: z.string().max(200).optional(),
  hsc_year_of_passing: z.number().int().min(1990).max(new Date().getFullYear()).optional(),
  hsc_marks: z.number().min(0).optional(),
  hsc_percentage: z.number().min(0).max(100).optional(),

  // Diploma Details
  diploma_branch: z.string().max(100).optional(),
  diploma_college: z.string().max(200).optional(),
  diploma_year_of_passing: z.number().int().min(1990).max(new Date().getFullYear()).optional(),
  diploma_marks: z.number().min(0).optional(),
  diploma_percentage: z.number().min(0).max(100).optional(),

  // Current Academic Status (REQUIRED for eligibility)
  current_cgpa: z.number().min(0).max(10, 'CGPA must be between 0 and 10'),
  current_backlogs: z.number().int().min(0).default(0),
});

/**
 * Add skill validator (Stage 3 - 40%)
 */
export const addSkillSchema = z.object({
  skill_name: z.string().min(2, 'Skill name must be at least 2 characters').max(100),
  skill_category: z.nativeEnum(SkillCategory),
  proficiency: z.nativeEnum(Proficiency).optional(),
});

/**
 * Add project validator
 */
export const addProjectSchema = z.object({
  title: z.string().min(3, 'Project title must be at least 3 characters').max(200),
  description: z.string().max(2000).optional(),
  technologies: z.array(z.string()).min(1, 'At least one technology is required'),
  project_type: z.nativeEnum(ProjectType).optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  is_ongoing: z.boolean().default(false),
  team_size: z.number().int().min(1).optional(),
  role: z.string().max(100).optional(),
  project_url: z.string().url('Invalid project URL').optional().or(z.literal('')),
  github_url: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
  is_sponsored: z.boolean().default(false),
  sponsor_name: z.string().max(200).optional(),
  sponsor_amount: z.number().min(0).optional(),
}).refine((data) => {
  if (!data.is_ongoing && data.start_date && data.end_date) {
    return new Date(data.end_date) >= new Date(data.start_date);
  }
  return true;
}, {
  message: 'End date must be after start date',
  path: ['end_date'],
});

/**
 * Update project validator
 */
export const updateProjectSchema = z.object({
  title: z.string().min(3, 'Project title must be at least 3 characters').max(200).optional(),
  description: z.string().max(2000).optional(),
  technologies: z.array(z.string()).min(1, 'At least one technology is required').optional(),
  project_type: z.nativeEnum(ProjectType).optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  is_ongoing: z.boolean().optional(),
  team_size: z.number().int().min(1).optional(),
  role: z.string().max(100).optional(),
  project_url: z.string().url('Invalid project URL').optional().or(z.literal('')),
  github_url: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
  is_sponsored: z.boolean().optional(),
  sponsor_name: z.string().max(200).optional(),
  sponsor_amount: z.number().min(0).optional(),
});

/**
 * Upload document validator
 */
export const uploadDocumentSchema = z.object({
  type: z.enum([
    'AADHAR',
    'PAN',
    'SSC_MARKSHEET',
    'HSC_MARKSHEET',
    'DIPLOMA_MARKSHEET',
    'SEMESTER_MARKSHEET',
    'PWD_CERTIFICATE',
    'OTHER',
  ]),
});
