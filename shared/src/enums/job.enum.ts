/**
 * Job and Recruiter Related Enums
 * Exported from Prisma schema
 */

export enum CompanySize {
  STARTUP_1_10 = 'STARTUP_1_10',
  SMALL_11_50 = 'SMALL_11_50',
  MEDIUM_51_200 = 'MEDIUM_51_200',
  LARGE_201_500 = 'LARGE_201_500',
  ENTERPRISE_500_PLUS = 'ENTERPRISE_500_PLUS',
}

export enum RecruiterStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  INTERNSHIP = 'INTERNSHIP',
  CONTRACT = 'CONTRACT',
  FREELANCE = 'FREELANCE',
}

export enum WorkMode {
  ONSITE = 'ONSITE',
  REMOTE = 'REMOTE',
  HYBRID = 'HYBRID',
}

export enum InterviewMode {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  HYBRID = 'HYBRID',
}

export enum JobStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  REJECTED = 'REJECTED',
}
