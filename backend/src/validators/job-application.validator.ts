/**
 * Job Application Validators
 * 
 * Zod validation schemas for job application operations
 */

import { z } from 'zod';

// ============================================
// JOB LISTING VALIDATORS
// ============================================

/**
 * Job listing query parameters schema
 */
export const jobListingQuerySchema = z.object({
  page: z
    .number()
    .int()
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit must not exceed 100')
    .default(20),
  status: z
    .enum(['ACTIVE', 'CLOSED'])
    .optional(),
  min_ctc: z
    .number()
    .min(0, 'Minimum CTC must be at least 0')
    .optional(),
  max_ctc: z
    .number()
    .min(0, 'Maximum CTC must be at least 0')
    .optional(),
  work_mode: z
    .enum(['ONSITE', 'REMOTE', 'HYBRID'])
    .optional(),
  employment_type: z
    .enum(['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'])
    .optional(),
  search: z
    .string()
    .max(200, 'Search query must not exceed 200 characters')
    .trim()
    .optional()
}).refine(
  (data) => {
    // If both min_ctc and max_ctc are provided, min should be less than max
    if (data.min_ctc !== undefined && data.max_ctc !== undefined) {
      return data.min_ctc <= data.max_ctc;
    }
    return true;
  },
  {
    message: 'Minimum CTC must be less than or equal to maximum CTC',
    path: ['min_ctc']
  }
);

// ============================================
// APPLICATION VALIDATORS
// ============================================

/**
 * Application submission schema
 */
export const applicationSubmissionSchema = z.object({
  resume_id: z
    .string()
    .uuid('Invalid resume ID format'),
  cover_letter: z
    .string()
    .max(2000, 'Cover letter must not exceed 2000 characters')
    .trim()
    .optional()
});

/**
 * Application listing query parameters schema
 */
export const applicationListingQuerySchema = z.object({
  page: z
    .number()
    .int()
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit must not exceed 100')
    .default(20),
  status: z
    .enum([
      'PENDING',
      'SHORTLISTED',
      'IN_PROGRESS',
      'OFFERED',
      'SELECTED',
      'REJECTED',
      'WITHDRAWN'
    ])
    .optional(),
  sort_by: z
    .enum(['application_date', 'company_name', 'job_title'])
    .default('application_date'),
  order: z
    .enum(['asc', 'desc'])
    .default('desc')
});

/**
 * Job ID parameter schema
 */
export const jobIdParamSchema = z.object({
  id: z.string().uuid('Invalid job ID format')
});

/**
 * Application ID parameter schema
 */
export const applicationIdParamSchema = z.object({
  id: z.string().uuid('Invalid application ID format')
});
