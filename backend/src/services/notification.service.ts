/**
 * Notification Service
 * 
 * Reusable service for creating notifications with email support
 */

import { PrismaClient, UserType, NotificationType } from '@prisma/client';
import { sendNotificationEmail } from './email.service';
import log from '../config/logger';

const prisma = new PrismaClient();

export interface CreateNotificationParams {
  userId: string;
  userType: UserType;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  channels?: string[];
}

/**
 * Create a notification for a user
 * Supports both in-app and email notifications
 * 
 * @param params - Notification parameters
 * @param tx - Optional Prisma transaction client
 */
export async function createNotification(
  params: CreateNotificationParams,
  tx?: any // Optional transaction
): Promise<void> {
  const prismaClient = tx || prisma;
  
  try {
    // Create notification in database
    const notification = await prismaClient.notification.create({
      data: {
        user_id: params.userId,
        user_type: params.userType,
        type: params.type,
        title: params.title,
        message: params.message,
        data: params.data || null,
        channels: params.channels || ['IN_APP'],
        is_read: false
      }
    });

    log.info('Notification created', {
      notification_id: notification.id,
      user_id: params.userId,
      user_type: params.userType,
      type: params.type,
      channels: params.channels
    });

    // Send email if EMAIL channel is included (async, don't wait)
    if (params.channels?.includes('EMAIL')) {
      // Get user email based on user type
      let email: string | null = null;
      
      if (params.userType === 'STUDENT') {
        const student = await prismaClient.student.findUnique({
          where: { id: params.userId },
          select: { email: true }
        });
        email = student?.email || null;
      } else if (params.userType === 'RECRUITER') {
        const recruiter = await prismaClient.recruiter.findUnique({
          where: { id: params.userId },
          select: { email: true }
        });
        email = recruiter?.email || null;
      } else if (params.userType === 'TPO_ADMIN') {
        const tpoAdmin = await prismaClient.tPOAdmin.findUnique({
          where: { id: params.userId },
          select: { email: true }
        });
        email = tpoAdmin?.email || null;
      } else if (params.userType === 'TPO_DEPT') {
        const tpoDept = await prismaClient.tPODept.findUnique({
          where: { id: params.userId },
          select: { email: true }
        });
        email = tpoDept?.email || null;
      }
      
      if (email) {
        // Send email asynchronously (don't await)
        sendNotificationEmail(email, params.title, params.message).catch(err => {
          log.error('Failed to send notification email:', {
            error: err.message,
            user_id: params.userId,
            email
          });
        });
      } else {
        log.warn('Email not found for user', {
          user_id: params.userId,
          user_type: params.userType
        });
      }
    }
  } catch (error: any) {
    log.error('Failed to create notification:', {
      error: error.message,
      user_id: params.userId,
      type: params.type
    });
    throw error;
  }
}

/**
 * Emit notification via Socket.io to all user's devices
 * 
 * @param io - Socket.io server instance
 * @param notification - Notification object
 */
export function emitNotification(io: any, notification: any) {
  const room = `user:${notification.user_type}:${notification.user_id}`;
  
  io.to(room).emit('notification', {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    data: notification.data,
    channels: notification.channels,
    is_read: notification.is_read,
    created_at: notification.created_at
  });
  
  log.info('Notification emitted via socket', {
    notification_id: notification.id,
    user_id: notification.user_id,
    user_type: notification.user_type,
    room: room
  });
}

/**
 * Get notifications with advanced filters
 * 
 * @param userId - User ID
 * @param userType - User type
 * @param filters - Filter options
 * @returns Notifications and metadata
 */
export async function getNotifications(
  userId: string,
  userType: UserType,
  filters: {
    page?: number;
    limit?: number;
    type?: NotificationType;
    is_read?: boolean;
    from_date?: Date;
    to_date?: Date;
    search?: string;
    sort?: 'created_at' | 'read_at';
    order?: 'asc' | 'desc';
  }
) {
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 20, 100);
  const skip = (page - 1) * limit;
  const sort = filters.sort || 'created_at';
  const order = filters.order || 'desc';
  
  const where: any = {
    user_id: userId,
    user_type: userType
  };
  
  if (filters.type) where.type = filters.type;
  if (filters.is_read !== undefined) where.is_read = filters.is_read;
  
  if (filters.from_date || filters.to_date) {
    where.created_at = {};
    if (filters.from_date) where.created_at.gte = filters.from_date;
    if (filters.to_date) where.created_at.lte = filters.to_date;
  }
  
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { message: { contains: filters.search, mode: 'insensitive' } }
    ];
  }
  
  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { [sort]: order },
      skip,
      take: limit
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { user_id: userId, user_type: userType, is_read: false }
    })
  ]);
  
  return {
    notifications,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
      unread_count: unreadCount
    }
  };
}

/**
 * Get single notification by ID
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID
 * @param userType - User type
 * @returns Notification object
 */
export async function getNotificationById(
  notificationId: string,
  userId: string,
  userType: UserType
) {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      user_id: userId,
      user_type: userType
    }
  });
  
  if (!notification) {
    throw new Error('Notification not found');
  }
  
  return notification;
}

/**
 * Get unread count with detailed breakdown
 * 
 * @param userId - User ID
 * @param userType - User type
 * @returns Unread count with breakdown
 */
export async function getUnreadCount(userId: string, userType: UserType) {
  const [total, byType, oldestUnread] = await Promise.all([
    prisma.notification.count({
      where: { user_id: userId, user_type: userType, is_read: false }
    }),
    prisma.notification.groupBy({
      by: ['type'],
      where: { user_id: userId, user_type: userType, is_read: false },
      _count: true
    }),
    prisma.notification.findFirst({
      where: { user_id: userId, user_type: userType, is_read: false },
      orderBy: { created_at: 'asc' },
      select: { created_at: true }
    })
  ]);
  
  const byTypeMap = byType.reduce((acc, item) => {
    acc[item.type] = item._count;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    unread_count: total,
    by_type: byTypeMap,
    oldest_unread: oldestUnread?.created_at || null
  };
}

/**
 * Mark notification as read
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID
 * @returns Updated notification
 */
export async function markNotificationAsRead(
  notificationId: string,
  userId: string
) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, user_id: userId }
  });
  
  if (!notification) {
    throw new Error('Notification not found');
  }
  
  if (notification.is_read) {
    return notification; // Already read, idempotent
  }
  
  return await prisma.notification.update({
    where: { id: notificationId },
    data: {
      is_read: true,
      read_at: new Date()
    }
  });
}

/**
 * Mark all notifications as read
 * 
 * @param userId - User ID
 * @param userType - User type
 * @returns Count of marked notifications
 */
export async function markAllAsRead(userId: string, userType: UserType) {
  const result = await prisma.notification.updateMany({
    where: {
      user_id: userId,
      user_type: userType,
      is_read: false
    },
    data: {
      is_read: true,
      read_at: new Date()
    }
  });
  
  return result.count;
}

/**
 * Mark multiple notifications as read (batch)
 * 
 * @param notificationIds - Array of notification IDs
 * @param userId - User ID
 * @returns Result with counts
 */
export async function markMultipleAsRead(
  notificationIds: string[],
  userId: string
) {
  // Verify all notifications belong to user
  const notifications = await prisma.notification.findMany({
    where: {
      id: { in: notificationIds },
      user_id: userId
    },
    select: { id: true }
  });
  
  const validIds = notifications.map(n => n.id);
  
  if (validIds.length === 0) {
    throw new Error('No valid notifications found');
  }
  
  const result = await prisma.notification.updateMany({
    where: {
      id: { in: validIds },
      is_read: false
    },
    data: {
      is_read: true,
      read_at: new Date()
    }
  });
  
  return {
    count: result.count,
    requested: notificationIds.length,
    valid: validIds.length
  };
}

/**
 * Delete notification
 * 
 * @param notificationId - Notification ID
 * @param userId - User ID
 * @returns Deleted notification ID
 */
export async function deleteNotification(
  notificationId: string,
  userId: string
) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, user_id: userId }
  });
  
  if (!notification) {
    throw new Error('Notification not found');
  }
  
  await prisma.notification.delete({
    where: { id: notificationId }
  });
  
  return { id: notificationId };
}
