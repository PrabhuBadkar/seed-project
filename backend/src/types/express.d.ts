/**
 * Express Type Extensions
 * 
 * Extend Express Request and Response types with custom properties
 */

import { Server as SocketIOServer } from 'socket.io';

declare global {
  namespace Express {
    /**
     * Extended Request interface
     */
    interface Request {
      // User information (set by auth middleware)
      user?: {
        id: string;
        email: string;
        role: 'STUDENT' | 'RECRUITER' | 'TPO_ADMIN' | 'TPO_DEPT';
        urn?: string; // For students
      };
      
      // File upload information
      file?: Express.Multer.File;
      files?: Express.Multer.File[];
    }

    /**
     * Extended Application interface
     */
    interface Application {
      // Socket.io server instance
      io?: SocketIOServer;
    }
  }
}

export {};
