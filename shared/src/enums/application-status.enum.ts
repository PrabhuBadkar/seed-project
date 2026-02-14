/**
 * Application Status Enums
 * Exported from Prisma schema
 */

export enum ApplicationStatus {
  PENDING = 'PENDING',
  SHORTLISTED = 'SHORTLISTED',
  IN_PROGRESS = 'IN_PROGRESS',
  OFFERED = 'OFFERED',
  SELECTED = 'SELECTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}

export enum RoundStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  SELECTED = 'SELECTED',
  REJECTED = 'REJECTED',
}
