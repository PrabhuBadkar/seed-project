/**
 * Notification Routes
 * 
 * Defines routes for notification management
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  listNotifications,
  getNotification,
  getUnreadCountHandler,
  markAsRead,
  markAllAsReadHandler,
  batchMarkAsRead,
  deleteNotificationHandler
} from '../controllers/notification.controller';
import { validateRequest } from '../middleware/validation.middleware';
import { 
  listNotificationsSchema,
  batchMarkReadSchema,
  notificationIdSchema
} from '../validators/notification.validator';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/notifications
 * @desc    List notifications with filters
 * @access  Private (All authenticated users)
 */
router.get('/', validateRequest(listNotificationsSchema), listNotifications);

/**
 * @route   GET /api/v1/notifications/unread/count
 * @desc    Get unread notification count
 * @access  Private (All authenticated users)
 */
router.get('/unread/count', getUnreadCountHandler);

/**
 * @route   GET /api/v1/notifications/:id
 * @desc    Get single notification
 * @access  Private (All authenticated users)
 */
router.get('/:id', validateRequest(notificationIdSchema), getNotification);

/**
 * @route   PUT /api/v1/notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private (All authenticated users)
 */
router.put('/:id/read', validateRequest(notificationIdSchema), markAsRead);

/**
 * @route   PUT /api/v1/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private (All authenticated users)
 */
router.put('/read-all', markAllAsReadHandler);

/**
 * @route   PUT /api/v1/notifications/batch/read
 * @desc    Batch mark notifications as read
 * @access  Private (All authenticated users)
 */
router.put('/batch/read', validateRequest(batchMarkReadSchema), batchMarkAsRead);

/**
 * @route   DELETE /api/v1/notifications/:id
 * @desc    Delete notification
 * @access  Private (All authenticated users)
 */
router.delete('/:id', validateRequest(notificationIdSchema), deleteNotificationHandler);

export default router;
