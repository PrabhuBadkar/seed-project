/**
 * Server Entry Point
 * 
 * Initializes Express app, connects to database, and starts HTTP server
 */

import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import createApp from './app';
import { config } from './config/env';
import log from './config/logger';
import { testDatabaseConnection, disconnectDatabase } from './config/database';

/**
 * Start the server
 */
async function startServer() {
  try {
    // Log startup
    log.info('🚀 Starting College Placement Management System API...');
    log.info(`Environment: ${config.env}`);
    log.info(`Port: ${config.port}`);

    // Test database connection
    log.info('📊 Testing database connection...');
    const dbConnected = await testDatabaseConnection();
    
    if (!dbConnected) {
      log.error('❌ Failed to connect to database. Exiting...');
      process.exit(1);
    }

    // Create Express app
    const app = createApp();

    // Create HTTP server
    const httpServer = http.createServer(app);

    // Initialize Socket.io (basic setup, full implementation in Step 8)
    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: config.socket.corsOrigin,
        credentials: true,
      },
    });

    // Basic Socket.io connection handler
    io.on('connection', (socket) => {
      log.info(`Socket connected: ${socket.id}`);
      
      socket.on('disconnect', () => {
        log.info(`Socket disconnected: ${socket.id}`);
      });
    });

    // Store io instance for later use
    (app as any).io = io;

    // Start HTTP server
    httpServer.listen(config.port, () => {
      log.info(`✅ Server running on http://localhost:${config.port}`);
      log.info(`✅ Health check: http://localhost:${config.port}/health`);
      log.info(`✅ API status: http://localhost:${config.port}/api/v1/status`);
      log.info(`✅ Socket.io ready on port ${config.port}`);
      log.info('');
      log.info('🎯 Ready to accept requests!');
    });

    // ============================================
    // GRACEFUL SHUTDOWN
    // ============================================

    /**
     * Handle graceful shutdown
     */
    async function gracefulShutdown(signal: string) {
      log.info(`\n${signal} received. Starting graceful shutdown...`);

      // Stop accepting new connections
      httpServer.close(async () => {
        log.info('HTTP server closed');

        // Close Socket.io connections
        io.close(() => {
          log.info('Socket.io server closed');
        });

        // Disconnect from database
        await disconnectDatabase();

        log.info('✅ Graceful shutdown completed');
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        log.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    }

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      log.error('Uncaught Exception:', {
        error: error.message,
        stack: error.stack,
      });
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason: any) => {
      log.error('Unhandled Rejection:', {
        reason: reason?.message || reason,
        stack: reason?.stack,
      });
      gracefulShutdown('UNHANDLED_REJECTION');
    });

  } catch (error: any) {
    log.error('Failed to start server:', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
}

// Start the server
startServer();
