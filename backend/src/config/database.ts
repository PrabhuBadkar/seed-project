/**
 * Database Configuration
 * 
 * Prisma Client singleton instance with connection pooling
 */

import { PrismaClient } from '@prisma/client';

// Prisma Client singleton
let prisma: PrismaClient;

/**
 * Get Prisma Client instance
 * Uses singleton pattern to ensure only one instance exists
 */
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' 
        ? ['query', 'error', 'warn'] 
        : ['error'],
    });

    // Handle graceful shutdown
    process.on('beforeExit', async () => {
      await prisma.$disconnect();
    });
  }

  return prisma;
}

/**
 * Test database connection
 */
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    const client = getPrismaClient();
    await client.$connect();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

/**
 * Disconnect from database
 */
export async function disconnectDatabase(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    console.log('Database disconnected');
  }
}

// Export default instance
export default getPrismaClient();
