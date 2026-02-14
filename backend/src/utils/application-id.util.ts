/**
 * Application ID Utility
 * 
 * Generates unique application IDs in format: APP-YYYYMMDD-NNNN
 */

import { PrismaClient } from '@prisma/client';
import log from '../config/logger';

const prisma = new PrismaClient();

/**
 * Generates a unique application ID
 * Format: APP-YYYYMMDD-NNNN
 * 
 * @returns Promise<string> - Unique application ID
 * 
 * @example
 * const appId = await generateApplicationId();
 * // Returns: "APP-20241215-0001"
 */
export async function generateApplicationId(): Promise<string> {
  try {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Find the last application for today
    const lastApp = await prisma.jobApplication.findFirst({
      where: {
        application_id: {
          startsWith: `APP-${dateStr}`
        }
      },
      orderBy: {
        created_at: 'desc'
      },
      select: {
        application_id: true
      }
    });
    
    let nextNumber = 1;
    if (lastApp) {
      const lastNumber = parseInt(lastApp.application_id.split('-')[2]);
      nextNumber = lastNumber + 1;
    }
    
    const applicationId = `APP-${dateStr}-${String(nextNumber).padStart(4, '0')}`;
    
    log.info('Generated application ID', {
      application_id: applicationId,
      date: dateStr,
      sequence: nextNumber
    });
    
    return applicationId;
  } catch (error) {
    log.error('Failed to generate application ID', { error });
    throw new Error('Failed to generate application ID');
  }
}

/**
 * Validates application ID format
 * 
 * @param applicationId - Application ID to validate
 * @returns boolean - True if valid format
 */
export function isValidApplicationIdFormat(applicationId: string): boolean {
  const pattern = /^APP-\d{8}-\d{4}$/;
  return pattern.test(applicationId);
}

/**
 * Extracts date from application ID
 * 
 * @param applicationId - Application ID
 * @returns Date | null - Extracted date or null if invalid
 */
export function extractDateFromApplicationId(applicationId: string): Date | null {
  if (!isValidApplicationIdFormat(applicationId)) {
    return null;
  }
  
  const dateStr = applicationId.split('-')[1];
  const year = parseInt(dateStr.substring(0, 4));
  const month = parseInt(dateStr.substring(4, 6)) - 1; // Month is 0-indexed
  const day = parseInt(dateStr.substring(6, 8));
  
  return new Date(year, month, day);
}
