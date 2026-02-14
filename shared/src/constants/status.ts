/**
 * Status Constants
 */

import {
  ApplicationStatus,
  RoundStatus,
  VerificationStatus,
  RecruiterStatus,
  JobStatus,
} from '../enums';

/**
 * Application status labels
 */
export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  [ApplicationStatus.PENDING]: 'Pending',
  [ApplicationStatus.SHORTLISTED]: 'Shortlisted',
  [ApplicationStatus.IN_PROGRESS]: 'In Progress',
  [ApplicationStatus.OFFERED]: 'Offered',
  [ApplicationStatus.SELECTED]: 'Selected',
  [ApplicationStatus.REJECTED]: 'Rejected',
  [ApplicationStatus.WITHDRAWN]: 'Withdrawn',
};

/**
 * Round status labels
 */
export const ROUND_STATUS_LABELS: Record<RoundStatus, string> = {
  [RoundStatus.PENDING]: 'Pending',
  [RoundStatus.SCHEDULED]: 'Scheduled',
  [RoundStatus.COMPLETED]: 'Completed',
  [RoundStatus.SELECTED]: 'Selected',
  [RoundStatus.REJECTED]: 'Rejected',
};

/**
 * Verification status labels
 */
export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  [VerificationStatus.PENDING]: 'Pending',
  [VerificationStatus.APPROVED]: 'Approved',
  [VerificationStatus.REJECTED]: 'Rejected',
};

/**
 * Recruiter status labels
 */
export const RECRUITER_STATUS_LABELS: Record<RecruiterStatus, string> = {
  [RecruiterStatus.DRAFT]: 'Draft',
  [RecruiterStatus.PENDING_APPROVAL]: 'Pending Approval',
  [RecruiterStatus.APPROVED]: 'Approved',
  [RecruiterStatus.REJECTED]: 'Rejected',
};

/**
 * Job status labels
 */
export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  [JobStatus.DRAFT]: 'Draft',
  [JobStatus.PENDING_APPROVAL]: 'Pending Approval',
  [JobStatus.ACTIVE]: 'Active',
  [JobStatus.CLOSED]: 'Closed',
  [JobStatus.REJECTED]: 'Rejected',
};

/**
 * Status colors for UI (Tailwind classes)
 */
export const STATUS_COLORS = {
  PENDING: 'yellow',
  APPROVED: 'green',
  REJECTED: 'red',
  ACTIVE: 'green',
  DRAFT: 'gray',
  CLOSED: 'gray',
  SHORTLISTED: 'blue',
  IN_PROGRESS: 'blue',
  OFFERED: 'purple',
  SELECTED: 'green',
  WITHDRAWN: 'gray',
  SCHEDULED: 'blue',
  COMPLETED: 'green',
} as const;
