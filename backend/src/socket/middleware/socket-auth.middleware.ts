/**
 * Socket.io Authentication Middleware
 * 
 * Authenticates socket connections using JWT tokens
 */

import { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../../config/env';
import log from '../../config/logger';

interface JWTPayload {
  userId: string;
  userType: string;
  email: string;
}

/**
 * Authenticate socket connection with JWT
 * 
 * @param socket - Socket.io socket instance
 * @param next - Next function
 */
export async function authenticateSocket(socket: Socket, next: Function) {
  try {
    // Get token from auth, headers, or query
    const token = 
      socket.handshake.auth.token || 
      socket.handshake.headers.authorization?.split(' ')[1] ||
      socket.handshake.query.token;
    
    if (!token) {
      log.warn('Socket authentication failed: No token provided', {
        socket_id: socket.id,
        ip: socket.handshake.address
      });
      return next(new Error('Authentication token required'));
    }

    // Verify token
    const decoded = jwt.verify(token as string, config.jwt.secret) as JWTPayload;
    
    if (!decoded || !decoded.userId || !decoded.userType) {
      log.warn('Socket authentication failed: Invalid token payload', {
        socket_id: socket.id
      });
      return next(new Error('Invalid authentication token'));
    }
    
    // Attach user info to socket
    socket.data.userId = decoded.userId;
    socket.data.userType = decoded.userType;
    socket.data.email = decoded.email;
    
    // Join user-specific room
    const room = `user:${decoded.userType}:${decoded.userId}`;
    socket.join(room);
    
    // Join role-based room (optional for broadcasts)
    const roleRoom = `role:${decoded.userType}`;
    socket.join(roleRoom);
    
    log.info('Socket authenticated', {
      socket_id: socket.id,
      user_id: decoded.userId,
      user_type: decoded.userType,
      rooms: [room, roleRoom]
    });
    
    // Emit authentication success
    socket.emit('authenticated', {
      userId: decoded.userId,
      userType: decoded.userType
    });
    
    next();
  } catch (error: any) {
    log.error('Socket authentication error', {
      socket_id: socket.id,
      error: error.message
    });
    
    if (error.name === 'JsonWebTokenError') {
      return next(new Error('Invalid authentication token'));
    } else if (error.name === 'TokenExpiredError') {
      return next(new Error('Authentication token expired'));
    }
    
    next(new Error('Authentication failed: ' + error.message));
  }
}
