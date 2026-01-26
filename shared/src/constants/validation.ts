/**
 * Validation Rules and Constants
 */

/**
 * Password validation rules
 */
export const PASSWORD_RULES = {
  MIN_LENGTH: 8,
  MAX_LENGTH: 128,
  REQUIRE_UPPERCASE: true,
  REQUIRE_LOWERCASE: true,
  REQUIRE_NUMBER: true,
  REQUIRE_SPECIAL_CHAR: true,
  SPECIAL_CHARS: '!@#$%^&*()_+-=[]{}|;:,.<>?',
} as const;

/**
 * Email validation
 */
export const EMAIL_RULES = {
  MAX_LENGTH: 255,
  PATTERN: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
} as const;

/**
 * Phone validation
 */
export const PHONE_RULES = {
  MIN_LENGTH: 10,
  MAX_LENGTH: 15,
  PATTERN: /^[0-9]{10,15}$/,
  INDIAN_PATTERN: /^[6-9][0-9]{9}$/,
} as const;

/**
 * Name validation
 */
export const NAME_RULES = {
  MIN_LENGTH: 2,
  MAX_LENGTH: 100,
  PATTERN: /^[a-zA-Z\s.'-]+$/,
} as const;

/**
 * URN (University Registration Number) validation
 */
export const URN_RULES = {
  MIN_LENGTH: 5,
  MAX_LENGTH: 20,
  PATTERN: /^[A-Z0-9]+$/,
} as const;

/**
 * File upload limits
 */
export const FILE_UPLOAD_LIMITS = {
  DOCUMENT_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  RESUME_MAX_SIZE: 2 * 1024 * 1024, // 2MB
  PHOTO_MAX_SIZE: 1 * 1024 * 1024, // 1MB
  ALLOWED_DOCUMENT_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ],
  ALLOWED_RESUME_TYPES: ['application/pdf'],
  ALLOWED_PHOTO_TYPES: ['image/jpeg', 'image/jpg', 'image/png'],
} as const;

/**
 * CGPA validation
 */
export const CGPA_RULES = {
  MIN: 0,
  MAX: 10,
  DECIMAL_PLACES: 2,
} as const;

/**
 * Percentage validation
 */
export const PERCENTAGE_RULES = {
  MIN: 0,
  MAX: 100,
  DECIMAL_PLACES: 2,
} as const;

/**
 * CTC validation (in LPA)
 */
export const CTC_RULES = {
  MIN: 0,
  MAX: 100,
  DECIMAL_PLACES: 2,
} as const;

/**
 * Text field length limits
 */
export const TEXT_LIMITS = {
  SHORT_TEXT: 255,
  MEDIUM_TEXT: 1000,
  LONG_TEXT: 5000,
  DESCRIPTION: 10000,
} as const;

/**
 * Pagination defaults
 */
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 50,
  MAX_LIMIT: 100,
} as const;

/**
 * OTP settings
 */
export const OTP_SETTINGS = {
  LENGTH: 6,
  EXPIRY_MINUTES: 10,
  MAX_ATTEMPTS: 3,
} as const;

/**
 * JWT token settings
 */
export const TOKEN_SETTINGS = {
  ACCESS_TOKEN_EXPIRY: '8h',
  REFRESH_TOKEN_EXPIRY: '7d',
} as const;

/**
 * Profile completion thresholds
 */
export const PROFILE_COMPLETION = {
  REGISTRATION: 20, // Base completion
  PERSONAL_DETAILS: 30, // Stage 1
  ACADEMIC_DETAILS: 30, // Stage 2
  SKILLS_AND_PROJECTS: 40, // Stage 3 (requires min 3 skills + 1 project)
  VERIFICATION_THRESHOLD: 60, // Personal + Academic
  MIN_SKILLS: 3,
  MIN_PROJECTS: 1,
} as const;

/**
 * Date formats
 */
export const DATE_FORMATS = {
  ISO: 'YYYY-MM-DD',
  DISPLAY: 'DD/MM/YYYY',
  DATETIME: 'DD/MM/YYYY HH:mm:ss',
  TIME: 'HH:mm:ss',
} as const;

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < PASSWORD_RULES.MIN_LENGTH) {
    errors.push(`Password must be at least ${PASSWORD_RULES.MIN_LENGTH} characters`);
  }

  if (password.length > PASSWORD_RULES.MAX_LENGTH) {
    errors.push(`Password must not exceed ${PASSWORD_RULES.MAX_LENGTH} characters`);
  }

  if (PASSWORD_RULES.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (PASSWORD_RULES.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (PASSWORD_RULES.REQUIRE_NUMBER && !/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (PASSWORD_RULES.REQUIRE_SPECIAL_CHAR) {
    const specialChars = PASSWORD_RULES.SPECIAL_CHARS.split('');
    const hasSpecial = specialChars.some((char) => password.includes(char));
    if (!hasSpecial) {
      errors.push('Password must contain at least one special character');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  return EMAIL_RULES.PATTERN.test(email) && email.length <= EMAIL_RULES.MAX_LENGTH;
}

/**
 * Validate phone number
 */
export function validatePhone(phone: string): boolean {
  return PHONE_RULES.PATTERN.test(phone);
}

/**
 * Validate Indian phone number
 */
export function validateIndianPhone(phone: string): boolean {
  return PHONE_RULES.INDIAN_PATTERN.test(phone);
}
