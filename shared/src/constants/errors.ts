/**
 * Error Codes
 * Standardized error codes for the application
 */

export const ERROR_CODES = {
  // Authentication errors (1000-1099)
  AUTH_INVALID_CREDENTIALS: 'AUTH_001',
  AUTH_TOKEN_EXPIRED: 'AUTH_002',
  AUTH_TOKEN_INVALID: 'AUTH_003',
  AUTH_UNAUTHORIZED: 'AUTH_004',
  AUTH_OTP_INVALID: 'AUTH_005',
  AUTH_OTP_EXPIRED: 'AUTH_006',
  AUTH_EMAIL_NOT_VERIFIED: 'AUTH_007',
  AUTH_ACCOUNT_DISABLED: 'AUTH_008',

  // Validation errors (2000-2099)
  VALIDATION_ERROR: 'VAL_001',
  VALIDATION_REQUIRED_FIELD: 'VAL_002',
  VALIDATION_INVALID_FORMAT: 'VAL_003',
  VALIDATION_INVALID_EMAIL: 'VAL_004',
  VALIDATION_INVALID_PHONE: 'VAL_005',
  VALIDATION_PASSWORD_WEAK: 'VAL_006',
  VALIDATION_FILE_TOO_LARGE: 'VAL_007',
  VALIDATION_FILE_TYPE_INVALID: 'VAL_008',

  // Resource errors (3000-3099)
  RESOURCE_NOT_FOUND: 'RES_001',
  RESOURCE_ALREADY_EXISTS: 'RES_002',
  RESOURCE_CONFLICT: 'RES_003',
  RESOURCE_DELETED: 'RES_004',

  // Permission errors (4000-4099)
  PERMISSION_DENIED: 'PERM_001',
  PERMISSION_INSUFFICIENT_ROLE: 'PERM_002',
  PERMISSION_ACCOUNT_NOT_APPROVED: 'PERM_003',

  // Business logic errors (5000-5099)
  BUSINESS_PROFILE_INCOMPLETE: 'BUS_001',
  BUSINESS_PROFILE_NOT_VERIFIED: 'BUS_002',
  BUSINESS_NOT_ELIGIBLE: 'BUS_003',
  BUSINESS_ALREADY_APPLIED: 'BUS_004',
  BUSINESS_ALREADY_PLACED: 'BUS_005',
  BUSINESS_DEADLINE_PASSED: 'BUS_006',
  BUSINESS_JOB_CLOSED: 'BUS_007',
  BUSINESS_APPLICATION_WITHDRAWN: 'BUS_008',

  // Operation errors (7000-7099)
  INVALID_OPERATION: 'OPS_001',
  INCOMPLETE_PROFILE: 'OPS_002',

  // Rate limiting errors (6000-6099)
  RATE_LIMIT_EXCEEDED: 'RATE_001',
  RATE_LIMIT_TOO_MANY_REQUESTS: 'RATE_002',

  // Server errors (9000-9099)
  INTERNAL_ERROR: 'SRV_001',
  DATABASE_ERROR: 'SRV_002',
  EXTERNAL_SERVICE_ERROR: 'SRV_003',
  FILE_UPLOAD_ERROR: 'SRV_004',
  EMAIL_SEND_ERROR: 'SRV_005',
} as const;

/**
 * Error messages
 */
export const ERROR_MESSAGES: Record<string, string> = {
  // Authentication
  [ERROR_CODES.AUTH_INVALID_CREDENTIALS]: 'Invalid email or password',
  [ERROR_CODES.AUTH_TOKEN_EXPIRED]: 'Authentication token has expired',
  [ERROR_CODES.AUTH_TOKEN_INVALID]: 'Invalid authentication token',
  [ERROR_CODES.AUTH_UNAUTHORIZED]: 'Authentication required',
  [ERROR_CODES.AUTH_OTP_INVALID]: 'Invalid OTP',
  [ERROR_CODES.AUTH_OTP_EXPIRED]: 'OTP has expired',
  [ERROR_CODES.AUTH_EMAIL_NOT_VERIFIED]: 'Email not verified',
  [ERROR_CODES.AUTH_ACCOUNT_DISABLED]: 'Account has been disabled',

  // Validation
  [ERROR_CODES.VALIDATION_ERROR]: 'Validation failed',
  [ERROR_CODES.VALIDATION_REQUIRED_FIELD]: 'Required field is missing',
  [ERROR_CODES.VALIDATION_INVALID_FORMAT]: 'Invalid format',
  [ERROR_CODES.VALIDATION_INVALID_EMAIL]: 'Invalid email address',
  [ERROR_CODES.VALIDATION_INVALID_PHONE]: 'Invalid phone number',
  [ERROR_CODES.VALIDATION_PASSWORD_WEAK]: 'Password is too weak',
  [ERROR_CODES.VALIDATION_FILE_TOO_LARGE]: 'File size exceeds limit',
  [ERROR_CODES.VALIDATION_FILE_TYPE_INVALID]: 'Invalid file type',

  // Resources
  [ERROR_CODES.RESOURCE_NOT_FOUND]: 'Resource not found',
  [ERROR_CODES.RESOURCE_ALREADY_EXISTS]: 'Resource already exists',
  [ERROR_CODES.RESOURCE_CONFLICT]: 'Resource conflict',
  [ERROR_CODES.RESOURCE_DELETED]: 'Resource has been deleted',

  // Permissions
  [ERROR_CODES.PERMISSION_DENIED]: 'Permission denied',
  [ERROR_CODES.PERMISSION_INSUFFICIENT_ROLE]: 'Insufficient role permissions',
  [ERROR_CODES.PERMISSION_ACCOUNT_NOT_APPROVED]: 'Account not approved',

  // Business logic
  [ERROR_CODES.BUSINESS_PROFILE_INCOMPLETE]: 'Profile is incomplete',
  [ERROR_CODES.BUSINESS_PROFILE_NOT_VERIFIED]: 'Profile is not verified',
  [ERROR_CODES.BUSINESS_NOT_ELIGIBLE]: 'Not eligible for this opportunity',
  [ERROR_CODES.BUSINESS_ALREADY_APPLIED]: 'Already applied to this job',
  [ERROR_CODES.BUSINESS_ALREADY_PLACED]: 'Already placed',
  [ERROR_CODES.BUSINESS_DEADLINE_PASSED]: 'Application deadline has passed',
  [ERROR_CODES.BUSINESS_JOB_CLOSED]: 'Job posting is closed',
  [ERROR_CODES.BUSINESS_APPLICATION_WITHDRAWN]: 'Application has been withdrawn',

  // Operations
  [ERROR_CODES.INVALID_OPERATION]: 'Invalid operation',
  [ERROR_CODES.INCOMPLETE_PROFILE]: 'Profile is incomplete',

  // Rate limiting
  [ERROR_CODES.RATE_LIMIT_EXCEEDED]: 'Rate limit exceeded',
  [ERROR_CODES.RATE_LIMIT_TOO_MANY_REQUESTS]: 'Too many requests',

  // Server
  [ERROR_CODES.INTERNAL_ERROR]: 'Internal server error',
  [ERROR_CODES.DATABASE_ERROR]: 'Database error',
  [ERROR_CODES.EXTERNAL_SERVICE_ERROR]: 'External service error',
  [ERROR_CODES.FILE_UPLOAD_ERROR]: 'File upload failed',
  [ERROR_CODES.EMAIL_SEND_ERROR]: 'Failed to send email',
};

/**
 * Get error message by code
 */
export function getErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] || 'An unexpected error occurred';
}
