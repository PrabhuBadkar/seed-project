/**
 * Common Validators
 * 
 * Reusable Zod schemas for common validation patterns
 */

import { z } from 'zod';

/**
 * Pagination schema
 * Standard page and limit validation
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * Date range schema
 * Validates that from_date is before to_date
 */
export const dateRangeSchema = z.object({
  from_date: z.string().datetime().optional(),
  to_date: z.string().datetime().optional(),
}).refine(
  (data) => {
    if (data.from_date && data.to_date) {
      return new Date(data.from_date) <= new Date(data.to_date);
    }
    return true;
  },
  { message: 'from_date must be before or equal to to_date' }
);

/**
 * Search query schema
 * Limits search query length and trims whitespace
 */
export const searchSchema = z.object({
  search: z.string().max(200).trim().optional(),
});

/**
 * Sort and order schema
 * Validates sort field and order direction
 */
export function createSortSchema(allowedFields: string[]) {
  return z.object({
    sort: z.enum(allowedFields as [string, ...string[]]).optional(),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
  });
}

/**
 * UUID schema
 * Strict UUID v4 validation
 */
export const uuidSchema = z.string().uuid({ message: 'Invalid UUID format' });

/**
 * Email schema
 * RFC 5322 compliant email validation
 */
export const emailSchema = z.string().email({ message: 'Invalid email format' }).toLowerCase().trim();

/**
 * Phone schema
 * International phone number format
 */
export const phoneSchema = z.string()
  .regex(/^\+?[1-9]\d{1,14}$/, { message: 'Invalid phone number format' })
  .min(10, 'Phone number must be at least 10 digits')
  .max(15, 'Phone number must not exceed 15 digits');

/**
 * URL schema
 * Validates HTTP/HTTPS URLs
 */
export const urlSchema = z.string().url({ message: 'Invalid URL format' }).trim();

/**
 * Password schema
 * Strong password requirements
 */
export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character');

/**
 * Date of birth schema
 * Must be at least 18 years old
 */
export const dateOfBirthSchema = z.string().refine(
  (date) => {
    const dob = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      return age - 1 >= 18;
    }
    
    return age >= 18;
  },
  { message: 'Must be at least 18 years old' }
);

/**
 * Future date schema
 * Date must be in the future
 */
export const futureDateSchema = z.string().refine(
  (date) => new Date(date) > new Date(),
  { message: 'Date must be in the future' }
);

/**
 * Past date schema
 * Date must be in the past
 */
export const pastDateSchema = z.string().refine(
  (date) => new Date(date) < new Date(),
  { message: 'Date must be in the past' }
);

/**
 * Graduation year schema
 * Must be current year or future
 */
export const graduationYearSchema = z.coerce.number()
  .int()
  .min(new Date().getFullYear(), 'Graduation year must be current year or future')
  .max(new Date().getFullYear() + 10, 'Graduation year cannot be more than 10 years in the future');

/**
 * Salary range schema
 * Validates that min salary is less than max salary
 */
export const salaryRangeSchema = z.object({
  min_salary: z.coerce.number().min(0, 'Minimum salary must be non-negative').optional(),
  max_salary: z.coerce.number().min(0, 'Maximum salary must be non-negative').optional(),
}).refine(
  (data) => {
    if (data.min_salary !== undefined && data.max_salary !== undefined) {
      return data.min_salary <= data.max_salary;
    }
    return true;
  },
  { message: 'Minimum salary must be less than or equal to maximum salary' }
);

/**
 * Array of strings schema with min/max items
 */
export function createStringArraySchema(minItems: number = 0, maxItems: number = 100) {
  return z.array(z.string().trim()).min(minItems).max(maxItems);
}

/**
 * Enum schema creator
 * Creates a schema for a specific enum
 */
export function createEnumSchema<T extends string>(values: readonly T[], fieldName: string = 'value') {
  return z.enum(values as [T, ...T[]], {
    errorMap: () => ({ message: `Invalid ${fieldName}. Allowed values: ${values.join(', ')}` }),
  });
}

/**
 * Optional string with trim
 */
export const optionalStringSchema = z.string().trim().optional();

/**
 * Required string with trim
 */
export const requiredStringSchema = z.string().trim().min(1, 'This field is required');

/**
 * Text area schema (longer text)
 */
export const textAreaSchema = z.string().trim().min(1).max(5000);

/**
 * Boolean schema with coercion
 */
export const booleanSchema = z.coerce.boolean();

/**
 * Positive integer schema
 */
export const positiveIntSchema = z.coerce.number().int().positive();

/**
 * Non-negative integer schema
 */
export const nonNegativeIntSchema = z.coerce.number().int().min(0);

/**
 * Percentage schema (0-100)
 */
export const percentageSchema = z.coerce.number().min(0).max(100);

/**
 * File upload schema
 */
export const fileUploadSchema = z.object({
  fieldname: z.string(),
  originalname: z.string(),
  encoding: z.string(),
  mimetype: z.string(),
  size: z.number(),
  filename: z.string(),
  path: z.string(),
});
