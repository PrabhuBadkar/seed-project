/**
 * Recruiter Validators
 * 
 * Zod validation schemas for recruiter registration and profile management
 */

import { z } from 'zod';

// ============================================
// REGISTRATION VALIDATORS
// ============================================

/**
 * Recruiter registration schema
 */
export const recruiterRegistrationSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .max(255, 'Email must not exceed 255 characters')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character'
    ),
  company_name: z
    .string()
    .min(2, 'Company name must be at least 2 characters')
    .max(200, 'Company name must not exceed 200 characters')
    .trim()
});

/**
 * Company details schema
 */
export const companyDetailsSchema = z.object({
  company_name: z
    .string()
    .min(2, 'Company name must be at least 2 characters')
    .max(200, 'Company name must not exceed 200 characters')
    .trim(),
  company_website: z
    .string()
    .url('Invalid website URL')
    .optional()
    .nullable(),
  industry: z
    .string()
    .max(100, 'Industry must not exceed 100 characters')
    .trim(),
  company_size: z.enum([
    'STARTUP_1_10',
    'SMALL_11_50',
    'MEDIUM_51_200',
    'LARGE_201_500',
    'ENTERPRISE_500_PLUS'
  ]),
  headquarters_city: z
    .string()
    .min(2, 'City must be at least 2 characters')
    .max(100, 'City must not exceed 100 characters')
    .trim(),
  headquarters_state: z
    .string()
    .min(2, 'State must be at least 2 characters')
    .max(100, 'State must not exceed 100 characters')
    .trim(),
  headquarters_country: z
    .string()
    .min(2, 'Country must be at least 2 characters')
    .max(100, 'Country must not exceed 100 characters')
    .trim(),
  year_established: z
    .number()
    .int()
    .min(1900, 'Year must be 1900 or later')
    .max(new Date().getFullYear(), 'Year cannot be in the future')
    .optional()
    .nullable(),
  company_logo_url: z
    .string()
    .optional()
    .nullable()
});

/**
 * Legal details schema
 */
export const legalDetailsSchema = z.object({
  gst_number: z
    .string()
    .length(15, 'GST number must be exactly 15 characters')
    .regex(
      /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/,
      'Invalid GST number format'
    )
    .trim(),
  cin_number: z
    .string()
    .length(21, 'CIN number must be exactly 21 characters')
    .regex(
      /^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/,
      'Invalid CIN number format'
    )
    .trim()
    .optional()
    .nullable(),
  pan_number: z
    .string()
    .length(10, 'PAN number must be exactly 10 characters')
    .regex(
      /^[A-Z]{5}\d{4}[A-Z]{1}$/,
      'Invalid PAN number format'
    )
    .trim(),
  registration_cert_url: z
    .string()
    .min(1, 'Registration certificate is required')
});

/**
 * POC (Point of Contact) details schema
 */
export const pocDetailsSchema = z.object({
  poc_name: z
    .string()
    .min(2, 'POC name must be at least 2 characters')
    .max(100, 'POC name must not exceed 100 characters')
    .trim(),
  poc_designation: z
    .string()
    .min(2, 'POC designation must be at least 2 characters')
    .max(100, 'POC designation must not exceed 100 characters')
    .trim(),
  poc_department: z
    .string()
    .min(2, 'POC department must be at least 2 characters')
    .max(100, 'POC department must not exceed 100 characters')
    .trim()
    .optional()
    .nullable(),
  poc_mobile: z
    .string()
    .regex(
      /^\+91-\d{10}$/,
      'Invalid phone format. Use +91-XXXXXXXXXX'
    )
    .trim(),
  poc_linkedin: z
    .string()
    .url('Invalid LinkedIn URL')
    .regex(
      /^https:\/\/(www\.)?linkedin\.com\/in\/.+$/,
      'Must be a valid LinkedIn profile URL'
    )
    .optional()
    .nullable()
});

/**
 * Document upload schema
 */
export const documentsSchema = z.object({
  authorization_letter_url: z
    .string()
    .min(1, 'Authorization letter is required'),
  company_logo_url: z
    .string()
    .optional()
    .nullable()
});

/**
 * Profile submission schema
 */
export const profileSubmissionSchema = z.object({
  terms_accepted: z
    .boolean()
    .refine(val => val === true, 'Terms must be accepted'),
  declaration: z
    .string()
    .min(10, 'Declaration must be at least 10 characters')
    .trim()
});

// ============================================
// PROFILE MANAGEMENT VALIDATORS
// ============================================

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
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
    .default(20)
});

/**
 * Job list query schema
 */
export const jobListQuerySchema = paginationSchema.extend({
  status: z
    .enum(['DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'CLOSED', 'REJECTED'])
    .optional(),
  sort_by: z
    .enum(['created_at', 'application_deadline', 'total_ctc'])
    .default('created_at'),
  order: z
    .enum(['asc', 'desc'])
    .default('desc')
});

/**
 * Application list query schema
 */
export const applicationListQuerySchema = paginationSchema.extend({
  status: z
    .enum(['PENDING', 'SHORTLISTED', 'IN_PROGRESS', 'OFFERED', 'SELECTED', 'REJECTED', 'WITHDRAWN'])
    .optional(),
  round: z
    .number()
    .int()
    .min(1)
    .optional(),
  sort_by: z
    .enum(['application_date', 'current_cgpa', 'student_name'])
    .default('application_date'),
  order: z
    .enum(['asc', 'desc'])
    .default('desc')
});

/**
 * Application status update schema
 */
export const applicationStatusUpdateSchema = z.object({
  status: z.enum([
    'PENDING',
    'SHORTLISTED',
    'IN_PROGRESS',
    'OFFERED',
    'SELECTED',
    'REJECTED'
  ]),
  current_round: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional(),
  feedback: z
    .string()
    .max(1000, 'Feedback must not exceed 1000 characters')
    .trim()
    .optional()
});
