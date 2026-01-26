/**
 * Notification Socket Event Handlers
 * 
 * Handles real-time notification events
 */

import { Server as SocketIOServer, Socket } from 'socket.io';
import { 
  markNotificationAsRead, 
  getUnreadCount,
  markMultipleAsRead,
  markAllAsRead
} from '../../services/notification.service';
import log from '../../config/logger';

/**
 * Setup notification event handlers for a socket
 * 
 * @param io - Socket.io server instance
 * @param socket - Socket instance
 */
export function setupNotificationHandlers(io: SocketIOServer, socket: Socket) {
  const userId = socket.data.userId;
  const userType = socket.data.userType;
  
  /**
   * Mark notification as read (real-time)
   */
  socket.on('mark_read', async (notificationId: string) => {
    try {
      if (!notificationId || typeof notificationId !== 'string') {
        socket.emit('error', { 
          message: 'Invalid notification ID',
          code: 'INVALID_INPUT'
        });
        return;
      }
      
      await markNotificationAsRead(notificationId, userId);
      
      // Emit to all user's devices
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('notification_read', { 
        id: notificationId,
        read_at: new Date().toISOString()
      });
      
      // Send updated unread count
      const count = await getUnreadCount(userId, userType);
      io.to(room).emit('unread_count', count);
      
      log.info('Notification marked as read via socket', {
        notification_id: notificationId,
        user_id: userId,
        socket_id: socket.id
      });
      
    } catch (error: any) {
      log.error('Failed to mark notification as read', {
        notification_id: notificationId,
        user_id: userId,
        error: error.message
      });
      socket.emit('error', { 
        message: error.message || 'Failed to mark notification as read',
        code: 'MARK_READ_FAILED'
      });
    }
  });
  
  /**
   * Batch mark as read
   */
  socket.on('mark_multiple_read', async (notificationIds: string[]) => {
    try {
      if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
        socket.emit('error', { 
          message: 'Invalid notification IDs',
          code: 'INVALID_INPUT'
        });
        return;
      }
      
      const result = await markMultipleAsRead(notificationIds, userId);
      
      // Emit to all user's devices
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('notifications_read', { 
        ids: notificationIds,
        marked_count: result.count
      });
      
      // Send updated unread count
      const count = await getUnreadCount(userId, userType);
      io.to(room).emit('unread_count', count);
      
      log.info('Batch notifications marked as read via socket', {
        user_id: userId,
        count: result.count,
        socket_id: socket.id
      });
      
    } catch (error: any) {
      log.error('Failed to batch mark notifications as read', {
        user_id: userId,
        error: error.message
      });
      socket.emit('error', { 
        message: error.message || 'Failed to mark notifications as read',
        code: 'BATCH_MARK_READ_FAILED'
      });
    }
  });
  
  /**
   * Mark all as read
   */
  socket.on('mark_all_read', async () => {
    try {
      const count = await markAllAsRead(userId, userType);
      
      // Emit to all user's devices
      const room = `user:${userType}:${userId}`;
      io.to(room).emit('all_read', { marked_count: count });
      
      // Send updated unread count (should be 0)
      io.to(room).emit('unread_count', {
        unread_count: 0,
        by_type: {},
        by_channel: {},
        oldest_unread: null
      });
      
      log.info('All notifications marked as read via socket', {
        user_id: userId,
        count: count,
        socket_id: socket.id
      });
      
    } catch (error: any) {
      log.error('Failed to mark all notifications as read', {
        user_id: userId,
        error: error.message
      });
      socket.emit('error', { 
        message: error.message || 'Failed to mark all notifications as read',
        code: 'MARK_ALL_READ_FAILED'
      });
    }
  });
  
  /**
   * Get unread count
   */
  socket.on('get_unread_count', async () => {
    try {
      const count = await getUnreadCount(userId, userType);
      socket.emit('unread_count', count);
      
      log.debug('Unread count requested via socket', {
        user_id: userId,
        count: count.unread_count,
        socket_id: socket.id
      });
      
    } catch (error: any) {
      log.error('Failed to get unread count', {
        user_id: userId,
        error: error.message
      });
      socket.emit('error', { 
        message: error.message || 'Failed to get unread count',
        code: 'UNREAD_COUNT_FAILED'
      });
    }
  });
  
  /**
   * Join custom room (for department-specific notifications)
   */
  socket.on('join_custom_room', (roomName: string) => {
    if (roomName && typeof roomName === 'string') {
      socket.join(roomName);
      log.info('Socket joined custom room', {
        socket_id: socket.id,
        user_id: userId,
        room: roomName
      });
    }
  });
  
  /**
   * Leave custom room
   */
  socket.on('leave_custom_room', (roomName: string) => {
    if (roomName && typeof roomName === 'string') {
      socket.leave(roomName);
      log.info('Socket left custom room', {
        socket_id: socket.id,
        user_id: userId,
        room: roomName
      });
    }
  });
}
