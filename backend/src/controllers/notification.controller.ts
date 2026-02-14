/**
 * Notification Controller
 * 
 * Handles notification-related HTTP requests
 */

import { Request, Response } from 'express';
import { 
  getNotifications, 
  getNotificationById,
  getUnreadCount, 
  markNotificationAsRead, 
  markAllAsRead,
  markMultipleAsRead,
  deleteNotification 
} from '../services/notification.service';
import log from '../config/logger';

/**
 * List notifications with filters
 * GET /api/v1/notifications
 */
export async function listNotifications(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    
    const filters = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 20,
      type: req.query.type as any,
      is_read: req.query.is_read === 'true' ? true : req.query.is_read === 'false' ? false : undefined,
      from_date: req.query.from_date ? new Date(req.query.from_date as string) : undefined,
      to_date: req.query.to_date ? new Date(req.query.to_date as string) : undefined,
      search: req.query.search as string,
      sort: (req.query.sort as 'created_at' | 'read_at') || 'created_at',
      order: (req.query.order as 'asc' | 'desc') || 'desc'
    };
    
    const result = await getNotifications(userId, userType, filters);
    
    log.info('Notifications listed', {
      user_id: userId,
      count: result.notifications.length,
      page: filters.page
    });
    
    return res.json({
      success: true,
      data: result.notifications,
      meta: result.meta,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to list notifications', {
      user_id: req.user?.id,
      error: error.message
    });
    return res.status(500).json({
      success: false,
      error: {
        code: 'NOTIFICATION_LIST_FAILED',
        message: error.message || 'Failed to retrieve notifications'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Get single notification
 * GET /api/v1/notifications/:id
 */
export async function getNotification(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    const notificationId = req.params.id;
    
    const notification = await getNotificationById(notificationId, userId, userType);
    
    return res.json({
      success: true,
      data: notification,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to get notification', {
      notification_id: req.params.id,
      user_id: req.user?.id,
      error: error.message
    });
    
    if (error.message === 'Notification not found') {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOTIFICATION_NOT_FOUND',
          message: 'Notification not found'
        },
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(500).json({
      success: false,
      error: {
        code: 'NOTIFICATION_GET_FAILED',
        message: error.message || 'Failed to retrieve notification'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Get unread count
 * GET /api/v1/notifications/unread/count
 */
export async function getUnreadCountHandler(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    
    const result = await getUnreadCount(userId, userType);
    
    return res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to get unread count', {
      user_id: req.user?.id,
      error: error.message
    });
    return res.status(500).json({
      success: false,
      error: {
        code: 'UNREAD_COUNT_FAILED',
        message: error.message || 'Failed to retrieve unread count'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Mark notification as read
 * PUT /api/v1/notifications/:id/read
 */
export async function markAsRead(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    const notificationId = req.params.id;
    
    const notification = await markNotificationAsRead(notificationId, userId);
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('notification_read', {
        id: notificationId,
        read_at: notification.read_at
      });
      
      // Send updated unread count
      const count = await getUnreadCount(userId, userType);
      io.to(room).emit('unread_count', count);
    }
    
    log.info('Notification marked as read', {
      notification_id: notificationId,
      user_id: userId
    });
    
    return res.json({
      success: true,
      data: {
        id: notification.id,
        is_read: notification.is_read,
        read_at: notification.read_at
      },
      message: 'Notification marked as read',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to mark notification as read', {
      notification_id: req.params.id,
      user_id: req.user?.id,
      error: error.message
    });
    
    if (error.message === 'Notification not found') {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOTIFICATION_NOT_FOUND',
          message: 'Notification not found'
        },
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(500).json({
      success: false,
      error: {
        code: 'MARK_READ_FAILED',
        message: error.message || 'Failed to mark notification as read'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Mark all as read
 * PUT /api/v1/notifications/read-all
 */
export async function markAllAsReadHandler(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    
    const count = await markAllAsRead(userId, userType);
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('all_read', { marked_count: count });
      
      // Send updated unread count (should be 0)
      io.to(room).emit('unread_count', {
        unread_count: 0,
        by_type: {},
        oldest_unread: null
      });
    }
    
    log.info('All notifications marked as read', {
      user_id: userId,
      count: count
    });
    
    return res.json({
      success: true,
      data: {
        marked_count: count,
        message: 'All notifications marked as read'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to mark all as read', {
      user_id: req.user?.id,
      error: error.message
    });
    return res.status(500).json({
      success: false,
      error: {
        code: 'MARK_ALL_READ_FAILED',
        message: error.message || 'Failed to mark all notifications as read'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Batch mark as read
 * PUT /api/v1/notifications/batch/read
 */
export async function batchMarkAsRead(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    const { notification_ids } = req.body;
    
    if (!Array.isArray(notification_ids) || notification_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'notification_ids must be a non-empty array'
        },
        timestamp: new Date().toISOString()
      });
    }
    
    const result = await markMultipleAsRead(notification_ids, userId);
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('notifications_read', {
        ids: notification_ids,
        marked_count: result.count
      });
      
      // Send updated unread count
      const count = await getUnreadCount(userId, userType);
      io.to(room).emit('unread_count', count);
    }
    
    log.info('Batch notifications marked as read', {
      user_id: userId,
      requested: result.requested,
      marked: result.count
    });
    
    return res.json({
      success: true,
      data: {
        marked_count: result.count,
        requested_count: result.requested,
        valid_count: result.valid,
        message: `${result.count} notifications marked as read`
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to batch mark as read', {
      user_id: req.user?.id,
      error: error.message
    });
    return res.status(500).json({
      success: false,
      error: {
        code: 'BATCH_MARK_READ_FAILED',
        message: error.message || 'Failed to mark notifications as read'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Delete notification
 * DELETE /api/v1/notifications/:id
 */
export async function deleteNotificationHandler(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userType = req.user!.role;
    const notificationId = req.params.id;
    
    await deleteNotification(notificationId, userId);
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('notification_deleted', {
        id: notificationId
      });
      
      // Send updated unread count
      const count = await getUnreadCount(userId, userType);
      io.to(room).emit('unread_count', count);
    }
    
    log.info('Notification deleted', {
      notification_id: notificationId,
      user_id: userId
    });
    
    return res.json({
      success: true,
      data: {
        id: notificationId,
        message: 'Notification deleted successfully'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    log.error('Failed to delete notification', {
      notification_id: req.params.id,
      user_id: req.user?.id,
      error: error.message
    });
    
    if (error.message === 'Notification not found') {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOTIFICATION_NOT_FOUND',
          message: 'Notification not found'
        },
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(500).json({
      success: false,
      error: {
        code: 'DELETE_FAILED',
        message: error.message || 'Failed to delete notification'
      },
      timestamp: new Date().toISOString()
    });
  }
}
