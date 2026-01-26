/**
 * Socket.io Server Initialization
 * 
 * Configures and initializes Socket.io with authentication and event handlers
 */

import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { authenticateSocket } from './middleware/socket-auth.middleware';
import { setupNotificationHandlers } from './handlers/notification.handler';
import { config } from '../config/env';
import log from '../config/logger';

/**
 * Initialize Socket.io server with enhanced features
 * 
 * @param httpServer - HTTP server instance
 * @returns Configured Socket.io server
 */
export function initializeSocketIO(httpServer: HTTPServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: config.socket.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
    connectTimeout: 45000,
    maxHttpBufferSize: 1e6, // 1MB
    allowEIO3: true // Support older clients
  });

  // Track active connections
  const activeConnections = new Map<string, Set<string>>(); // userId -> Set of socketIds

  // Authentication middleware
  io.use(authenticateSocket);

  // Connection handler
  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    const userType = socket.data.userType;
    
    log.info('Socket connected', {
      socket_id: socket.id,
      user_id: userId,
      user_type: userType,
      transport: socket.conn.transport.name
    });
    
    // Track connection
    if (!activeConnections.has(userId)) {
      activeConnections.set(userId, new Set());
    }
    activeConnections.get(userId)!.add(socket.id);
    
    // Setup notification handlers
    setupNotificationHandlers(io, socket);
    
    // Heartbeat
    socket.on('ping', () => {
      socket.emit('pong');
    });
    
    // Disconnect handler
    socket.on('disconnect', (reason) => {
      log.info('Socket disconnected', {
        socket_id: socket.id,
        user_id: userId,
        reason: reason
      });
      
      // Remove from active connections
      const userSockets = activeConnections.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          activeConnections.delete(userId);
        }
      }
    });
    
    // Error handler
    socket.on('error', (error) => {
      log.error('Socket error', {
        socket_id: socket.id,
        user_id: userId,
        error: error.message
      });
    });
  });

  // Store active connections for monitoring
  (io as any).activeConnections = activeConnections;

  log.info('Socket.io server initialized', {
    cors_origin: config.socket.corsOrigin,
    transports: ['websocket', 'polling']
  });

  return io;
}

/**
 * Get active connections map
 * 
 * @param io - Socket.io server instance
 * @returns Map of userId to socket IDs
 */
export function getActiveConnections(io: SocketIOServer): Map<string, Set<string>> {
  return (io as any).activeConnections || new Map();
}

/**
 * Check if user is online
 * 
 * @param io - Socket.io server instance
 * @param userId - User ID to check
 * @returns True if user has active connections
 */
export function isUserOnline(io: SocketIOServer, userId: string): boolean {
  const connections = getActiveConnections(io);
  return connections.has(userId) && connections.get(userId)!.size > 0;
}
