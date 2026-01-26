/**
 * Verification Validators
 * 
 * Zod schemas for validating verification-related requests
 */

import { z } from 'zod';

/**
 * Approve verification schema
 */
export const approveVerificationSchema = z.object({
  internal_notes: z.string().max(1000, 'Internal notes must not exceed 1000 characters').trim().optional(),
});

/**
 * Reject verification schema
 */
export const rejectVerificationSchema = z.object({
  rejection_reason: z.string()
    .min(10, 'Rejection reason must be at least 10 characters')
    .max(500, 'Rejection reason must not exceed 500 characters')
    .trim(),
  internal_notes: z.string().max(1000, 'Internal notes must not exceed 1000 characters').trim().optional(),
});

/**
 * Pagination schema for listing verifications
 */
export const paginationSchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 50),
}).refine(data => data.page >= 1, {
  message: 'Page must be at least 1',
  path: ['page']
}).refine(data => data.limit >= 1 && data.limit <= 100, {
  message: 'Limit must be between 1 and 100',
  path: ['limit']
});
