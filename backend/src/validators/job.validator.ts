/**
 * Job Validators
 * 
 * Zod validation schemas for job posting wizard
 */

import { z } from 'zod';

// ============================================
// JOB POSTING VALIDATORS
// ============================================

/**
 * Create draft job schema
 */
export const createDraftJobSchema = z.object({
  job_title: z
    .string()
    .min(5, 'Job title must be at least 5 characters')
    .max(200, 'Job title must not exceed 200 characters')
    .trim()
});

/**
 * Job details schema
 */
export const jobDetailsSchema = z.object({
  job_title: z
    .string()
    .min(5, 'Job title must be at least 5 characters')
    .max(200, 'Job title must not exceed 200 characters')
    .trim(),
  employment_type: z.enum([
    'FULL_TIME',
    'PART_TIME',
    'INTERNSHIP',
    'CONTRACT',
    'FREELANCE'
  ]),
  job_description: z
    .string()
    .min(100, 'Job description must be at least 100 characters')
    .max(5000, 'Job description must not exceed 5000 characters')
    .trim(),
  key_responsibilities: z
    .string()
    .max(2000, 'Key responsibilities must not exceed 2000 characters')
    .trim()
    .optional()
    .nullable(),
  required_qualifications: z
    .string()
    .max(1000, 'Required qualifications must not exceed 1000 characters')
    .trim()
    .optional()
    .nullable(),
  required_experience: z
    .string()
    .max(100, 'Required experience must not exceed 100 characters')
    .trim()
});

/**
 * Job skills schema
 */
export const jobSkillsSchema = z.object({
  required_skills: z
    .array(
      z.string()
        .min(2, 'Skill name must be at least 2 characters')
        .max(100, 'Skill name must not exceed 100 characters')
        .trim()
    )
    .min(1, 'At least one required skill must be specified')
    .max(20, 'Cannot exceed 20 required skills'),
  preferred_skills: z
    .array(
      z.string()
        .min(2, 'Skill name must be at least 2 characters')
        .max(100, 'Skill name must not exceed 100 characters')
        .trim()
    )
    .max(10, 'Cannot exceed 10 preferred skills')
    .optional()
    .default([])
});

/**
 * Job location schema
 */
export const jobLocationSchema = z.object({
  work_mode: z.enum(['ONSITE', 'REMOTE', 'HYBRID']),
  work_city: z
    .string()
    .min(2, 'City must be at least 2 characters')
    .max(100, 'City must not exceed 100 characters')
    .trim()
    .optional()
    .nullable(),
  work_state: z
    .string()
    .min(2, 'State must be at least 2 characters')
    .max(100, 'State must not exceed 100 characters')
    .trim()
    .optional()
    .nullable(),
  work_country: z
    .string()
    .min(2, 'Country must be at least 2 characters')
    .max(100, 'Country must not exceed 100 characters')
    .trim()
}).refine(
  (data) => {
    // If work_mode is not REMOTE, city and state are required
    if (data.work_mode !== 'REMOTE') {
      return !!data.work_city && !!data.work_state;
    }
    return true;
  },
  {
    message: 'City and state are required for ONSITE and HYBRID work modes',
    path: ['work_city']
  }
);

/**
 * Job eligibility schema
 */
export const jobEligibilitySchema = z.object({
  min_ssc_percentage: z
    .number()
    .min(0, 'SSC percentage must be at least 0')
    .max(100, 'SSC percentage cannot exceed 100')
    .optional()
    .nullable(),
  min_hsc_percentage: z
    .number()
    .min(0, 'HSC percentage must be at least 0')
    .max(100, 'HSC percentage cannot exceed 100')
    .optional()
    .nullable(),
  min_cgpa: z
    .number()
    .min(0, 'CGPA must be at least 0')
    .max(10, 'CGPA cannot exceed 10'),
  max_backlogs: z
    .number()
    .int()
    .min(0, 'Max backlogs must be at least 0')
    .max(10, 'Max backlogs cannot exceed 10'),
  allowed_branches: z
    .array(z.string().trim())
    .min(1, 'At least one branch must be specified'),
  graduation_years: z
    .array(z.number().int())
    .min(1, 'At least one graduation year must be specified')
    .refine(
      (years) => {
        const currentYear = new Date().getFullYear();
        return years.every(year => year >= currentYear && year <= currentYear + 5);
      },
      {
        message: 'Graduation years must be between current year and current year + 5'
      }
    ),
  eligible_degrees: z
    .array(z.string().trim())
    .min(1, 'At least one degree must be specified')
});

/**
 * Job compensation schema
 */
export const jobCompensationSchema = z.object({
  total_ctc: z
    .number()
    .min(100000, 'CTC must be at least 1,00,000 INR')
    .max(100000000, 'CTC cannot exceed 10,00,00,000 INR'),
  base_salary: z
    .number()
    .min(0)
    .optional()
    .nullable(),
  variable_pay: z
    .number()
    .min(0)
    .optional()
    .nullable(),
  benefits_allowances: z
    .string()
    .max(1000, 'Benefits must not exceed 1000 characters')
    .trim()
    .optional()
    .nullable(),
  joining_bonus: z
    .number()
    .min(0)
    .optional()
    .nullable()
}).refine(
  (data) => {
    // Base salary should not exceed total CTC
    if (data.base_salary && data.total_ctc) {
      return data.base_salary <= data.total_ctc;
    }
    return true;
  },
  {
    message: 'Base salary cannot exceed total CTC',
    path: ['base_salary']
  }
);

/**
 * Selection round schema
 */
const selectionRoundSchema = z.object({
  round_number: z.number().int().min(1),
  round_name: z
    .string()
    .min(2, 'Round name must be at least 2 characters')
    .max(100, 'Round name must not exceed 100 characters')
    .trim(),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .trim()
    .optional()
    .nullable()
});

/**
 * Job selection process schema
 */
export const jobProcessSchema = z.object({
  total_rounds: z
    .number()
    .int()
    .min(1, 'At least one round is required')
    .max(10, 'Cannot exceed 10 rounds'),
  round_details: z
    .array(selectionRoundSchema)
    .min(1, 'At least one round detail is required'),
  expected_timeline: z
    .string()
    .max(100, 'Timeline must not exceed 100 characters')
    .trim()
    .optional()
    .nullable(),
  interview_mode: z
    .enum(['ONLINE', 'OFFLINE', 'HYBRID'])
}).refine(
  (data) => {
    // Validate that round_details length matches total_rounds
    return data.round_details.length === data.total_rounds;
  },
  {
    message: 'Number of round details must match total_rounds',
    path: ['round_details']
  }
).refine(
  (data) => {
    // Validate that round numbers are sequential
    const roundNumbers = data.round_details.map(r => r.round_number).sort((a, b) => a - b);
    for (let i = 0; i < roundNumbers.length; i++) {
      if (roundNumbers[i] !== i + 1) {
        return false;
      }
    }
    return true;
  },
  {
    message: 'Round numbers must be sequential starting from 1',
    path: ['round_details']
  }
);

/**
 * Job bond details schema
 */
export const jobBondSchema = z.object({
  has_bond: z.boolean(),
  bond_duration_months: z
    .number()
    .int()
    .min(1, 'Bond duration must be at least 1 month')
    .max(60, 'Bond duration cannot exceed 60 months')
    .optional()
    .nullable(),
  bond_amount: z
    .number()
    .min(0, 'Bond amount must be at least 0')
    .optional()
    .nullable(),
  bond_terms: z
    .string()
    .min(10, 'Bond terms must be at least 10 characters')
    .max(1000, 'Bond terms must not exceed 1000 characters')
    .trim()
    .optional()
    .nullable(),
  notice_period: z
    .string()
    .max(100, 'Notice period must not exceed 100 characters')
    .trim()
}).refine(
  (data) => {
    // If has_bond is true, bond details are required
    if (data.has_bond) {
      return !!data.bond_duration_months && data.bond_amount !== null && !!data.bond_terms;
    }
    return true;
  },
  {
    message: 'Bond duration, amount, and terms are required when bond is applicable',
    path: ['bond_duration_months']
  }
);

/**
 * Job application settings schema
 */
export const jobSettingsSchema = z.object({
  number_of_openings: z
    .number()
    .int()
    .min(1, 'At least 1 opening is required')
    .max(1000, 'Cannot exceed 1000 openings'),
  application_deadline: z
    .string()
    .datetime()
    .refine(
      (date) => {
        const deadline = new Date(date);
        const minDeadline = new Date();
        minDeadline.setDate(minDeadline.getDate() + 7);
        return deadline >= minDeadline;
      },
      {
        message: 'Application deadline must be at least 7 days from today'
      }
    ),
  auto_close: z.boolean(),
  additional_instructions: z
    .string()
    .max(1000, 'Instructions must not exceed 1000 characters')
    .trim()
    .optional()
    .nullable()
});

/**
 * Job submission schema
 */
export const jobSubmissionSchema = z.object({
  confirmation: z
    .string()
    .min(10, 'Confirmation message is required')
    .trim()
});
