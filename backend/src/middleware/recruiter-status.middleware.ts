/**
 * Recruiter Status Middleware
 * 
 * Middleware to check if recruiter is approved before allowing certain operations
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { errorResponse } from '../utils/response.util';
import { ERROR_CODES } from 'placement-system-shared';
import log from '../config/logger';

const prisma = new PrismaClient();

/**
 * Middleware to check if recruiter is approved
 * Only approved recruiters can create jobs and manage applications
 */
export const requireApprovedRecruiter = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
      select: {
        id: true,
        status: true,
        company_name: true,
        rejection_reason: true
      }
    });
    
    if (!recruiter) {
      log.warn('Recruiter not found', { recruiter_id: recruiterId });
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter profile not found'
        )
      );
      return;
    }
    
    if (recruiter.status !== 'APPROVED') {
      log.warn('Unapproved recruiter attempted restricted action', {
        recruiter_id: recruiterId,
        company_name: recruiter.company_name,
        status: recruiter.status,
        action: req.path
      });
      
      let message = 'Recruiter profile not approved';
      
      if (recruiter.status === 'DRAFT') {
        message = 'Please complete your profile and submit for approval';
      } else if (recruiter.status === 'PENDING_APPROVAL') {
        message = 'Your profile is pending approval. Please wait for TPO Admin approval';
      } else if (recruiter.status === 'REJECTED') {
        message = `Your profile was rejected. Reason: ${recruiter.rejection_reason || 'Not specified'}`;
      }
      
      res.status(403).json(
        errorResponse(
          ERROR_CODES.PERMISSION_DENIED,
          message,
          {
            status: recruiter.status,
            rejection_reason: recruiter.rejection_reason
          }
        )
      );
      return;
    }
    
    // Recruiter is approved, proceed
    next();
  } catch (error) {
    log.error('Error in requireApprovedRecruiter middleware', { error });
    res.status(500).json(
      errorResponse(
        ERROR_CODES.INTERNAL_ERROR,
        'Internal server error'
      )
    );
  }
};
