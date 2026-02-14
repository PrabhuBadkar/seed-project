/**
 * Role-Based Access Control Middleware
 * 
 * Check if authenticated user has required role(s)
 */

import { Request, Response, NextFunction } from 'express';
import { UserType } from 'placement-system-shared';
import { errorResponse, ErrorCodes } from '../utils/response.util';
import log from '../config/logger';

/**
 * Require specific role(s) middleware factory
 * @param roles - Array of allowed user roles
 * @returns Middleware function
 */
export function requireRole(roles: UserType[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        res.status(401).json(
          errorResponse(
            ErrorCodes.AUTH_UNAUTHORIZED,
            'Authentication required',
            [{ message: 'You must be logged in to access this resource' }]
          )
        );
        return;
      }

      // Check if user has required role
      if (!roles.includes(req.user.role as UserType)) {
        log.warn('Access denied - insufficient permissions:', {
          userId: req.user.id,
          userRole: req.user.role,
          requiredRoles: roles,
          path: req.path,
        });

        res.status(403).json(
          errorResponse(
            ErrorCodes.PERMISSION_DENIED,
            'Insufficient permissions',
            [{
              message: `This resource requires one of the following roles: ${roles.join(', ')}`,
              userRole: req.user.role,
              requiredRoles: roles,
            }]
          )
        );
        return;
      }

      // User has required role, proceed
      log.debug('Role check passed:', {
        userId: req.user.id,
        userRole: req.user.role,
        requiredRoles: roles,
      });

      next();
    } catch (error: any) {
      log.error('Role check error:', { error: error.message });
      res.status(500).json(
        errorResponse(
          ErrorCodes.INTERNAL_ERROR,
          'Role verification failed',
          [{ message: 'An error occurred during role verification' }]
        )
      );
    }
  };
}

/**
 * Require student role
 */
export const requireStudent = requireRole([UserType.STUDENT]);

/**
 * Require recruiter role
 */
export const requireRecruiter = requireRole([UserType.RECRUITER]);

/**
 * Require TPO Admin role
 */
export const requireTPOAdmin = requireRole([UserType.TPO_ADMIN]);

/**
 * Require TPO Dept role
 */
export const requireTPODept = requireRole([UserType.TPO_DEPT]);

/**
 * Require any TPO role (Admin or Dept)
 */
export const requireTPO = requireRole([UserType.TPO_ADMIN, UserType.TPO_DEPT]);

/**
 * Require admin or student role
 */
export const requireAdminOrStudent = requireRole([UserType.TPO_ADMIN, UserType.STUDENT]);
