/**
 * Role Constants and Permissions
 */

import { UserType } from '../enums';

/**
 * User roles
 */
export const USER_ROLES = {
  STUDENT: UserType.STUDENT,
  RECRUITER: UserType.RECRUITER,
  TPO_ADMIN: UserType.TPO_ADMIN,
  TPO_DEPT: UserType.TPO_DEPT,
} as const;

/**
 * Role permissions mapping
 */
export const ROLE_PERMISSIONS = {
  [UserType.STUDENT]: [
    'profile:read',
    'profile:update',
    'jobs:read',
    'applications:create',
    'applications:read',
    'applications:withdraw',
    'documents:upload',
    'documents:read',
    'resume:upload',
    'resume:generate',
    'verification:request',
  ],
  [UserType.RECRUITER]: [
    'profile:read',
    'profile:update',
    'jobs:create',
    'jobs:read',
    'jobs:update',
    'jobs:delete',
    'applications:read',
    'applications:update',
    'applications:round-update',
  ],
  [UserType.TPO_ADMIN]: [
    'recruiters:read',
    'recruiters:approve',
    'recruiters:reject',
    'jobs:read',
    'jobs:approve',
    'jobs:reject',
    'applications:read',
    'applications:approve',
    'applications:reject',
    'students:read',
    'dashboard:read',
    'reports:read',
    'audit-logs:read',
  ],
  [UserType.TPO_DEPT]: [
    'students:read',
    'students:verify',
    'verification:read',
    'verification:approve',
    'verification:reject',
    'department:read',
  ],
} as const;

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: UserType, permission: string): boolean {
  const permissions = ROLE_PERMISSIONS[role] as readonly string[] | undefined;
  return permissions?.includes(permission) || false;
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserType): readonly string[] {
  return (ROLE_PERMISSIONS[role] as readonly string[]) || [];
}
