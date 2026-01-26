/**
 * Notification Validators
 * 
 * Zod schemas for validating notification requests
 */

import { z } from 'zod';
import { NotificationType } from '@prisma/client';

/**
 * List notifications query schema
 */
export const listNotificationsSchema = z.object({
  query: z.object({
    page: z.string().optional().transform(val => val ? parseInt(val) : 1),
    limit: z.string().optional().transform(val => val ? Math.min(parseInt(val), 100) : 20),
    type: z.nativeEnum(NotificationType).optional(),
    is_read: z.enum(['true', 'false']).optional(),
    from_date: z.string().datetime().optional(),
    to_date: z.string().datetime().optional(),
    search: z.string().max(200).optional(),
    sort: z.enum(['created_at', 'read_at']).optional(),
    order: z.enum(['asc', 'desc']).optional()
  })
});

/**
 * Batch mark as read schema
 */
export const batchMarkReadSchema = z.object({
  body: z.object({
    notification_ids: z.array(z.string().uuid()).min(1).max(100)
  })
});

/**
 * Notification ID param schema
 */
export const notificationIdSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});
