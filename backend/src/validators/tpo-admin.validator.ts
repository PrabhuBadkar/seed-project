/**
 * TPO Admin Validators
 * 
 * Zod validation schemas for TPO admin operations
 */

import { z } from 'zod';

// ============================================
// APPROVAL/REJECTION VALIDATORS
// ============================================

/**
 * Approval request schema
 */
export const approvalSchema = z.object({
  remarks: z
    .string()
    .max(1000, 'Remarks must not exceed 1000 characters')
    .trim()
    .optional()
});

/**
 * Rejection request schema
 */
export const rejectionSchema = z.object({
  rejection_reason: z
    .string()
    .min(10, 'Rejection reason must be at least 10 characters')
    .max(1000, 'Rejection reason must not exceed 1000 characters')
    .trim()
});

// ============================================
// PAGINATION VALIDATORS
// ============================================

/**
 * Pagination query parameters schema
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

// ============================================
// ID PARAMETER VALIDATORS
// ============================================

/**
 * Entity ID parameter schema
 */
export const entityIdParamSchema = z.object({
  id: z.string().uuid('Invalid entity ID format')
});
