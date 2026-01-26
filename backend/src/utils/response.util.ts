/**
 * Standardized API Response Utilities
 * 
 * Provides consistent response formats for success and error responses
 * across the entire API. Uses shared types from placement-system-shared.
 */

import {
  ApiSuccessResponse,
  ApiErrorResponse,
  PaginatedApiResponse,
  PaginationMeta,
  ApiErrorDetail,
  ERROR_CODES,
} from 'placement-system-shared';

// Re-export ErrorCodes for convenience
export const ErrorCodes = ERROR_CODES;

/**
 * Create a standardized success response
 * @param data - The response data
 * @param message - Optional success message
 */
export function successResponse<T>(
  data: T,
  message?: string
): ApiSuccessResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create a standardized error response
 * @param code - Error code (e.g., 'VALIDATION_ERROR', 'AUTH_ERROR')
 * @param message - User-friendly error message
 * @param details - Optional error details (e.g., validation errors)
 * @param stack - Optional stack trace (only in development)
 */
export function errorResponse(
  code: string,
  message: string,
  details?: ApiErrorDetail[] | Record<string, any>,
  stack?: string
): ApiErrorResponse {
  const response: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
    },
    timestamp: new Date().toISOString(),
  };

  if (details) {
    if (Array.isArray(details) && details.length > 0) {
      response.error.details = details;
    } else if (!Array.isArray(details)) {
      // Convert object to details array
      response.error.details = [{ message: 'Additional details', ...details }];
    }
  }

  // Only include stack trace in development
  if (stack && process.env.NODE_ENV === 'development') {
    response.error.stack = stack;
  }

  return response;
}

/**
 * Create a paginated response with metadata
 * @param data - Array of data items
 * @param page - Current page number
 * @param limit - Items per page
 * @param total - Total number of items
 * @param message - Optional success message
 */
export function paginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number,
  message?: string
): PaginatedApiResponse<T> {
  const totalPages = Math.ceil(total / limit);
  
  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };

  return {
    success: true,
    data,
    message,
    meta,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Export types for convenience
 */
export type {
  ApiSuccessResponse,
  ApiErrorResponse,
  PaginatedApiResponse,
  PaginationMeta,
  ApiErrorDetail,
};

/**
 * Enhanced error response with field-level error mapping
 * Maps Zod validation errors to field-specific error details
 * 
 * @param zodError - Zod validation error
 * @returns ApiErrorResponse with field-level details
 */
export function validationErrorResponse(zodError: any): ApiErrorResponse {
  const details: ApiErrorDetail[] = zodError.errors.map((err: any) => ({
    field: err.path.join('.'),
    message: err.message,
    code: err.code,
  }));

  return errorResponse(
    ErrorCodes.VALIDATION_ERROR,
    'Validation failed',
    details
  );
}

/**
 * Create error response for not found resources
 * 
 * @param resource - Resource name (e.g., 'User', 'Job', 'Application')
 * @param identifier - Resource identifier
 * @returns ApiErrorResponse
 */
export function notFoundResponse(resource: string, identifier?: string): ApiErrorResponse {
  const message = identifier 
    ? `${resource} with identifier '${identifier}' not found`
    : `${resource} not found`;

  return errorResponse(
    ErrorCodes.RESOURCE_NOT_FOUND,
    message,
    [{ message: `The requested ${resource.toLowerCase()} does not exist` }]
  );
}

/**
 * Create error response for unauthorized access
 * 
 * @param message - Custom message
 * @returns ApiErrorResponse
 */
export function unauthorizedResponse(message: string = 'Unauthorized access'): ApiErrorResponse {
  return errorResponse(
    ErrorCodes.AUTH_UNAUTHORIZED,
    message,
    [{ message: 'You do not have permission to access this resource' }]
  );
}

/**
 * Create error response for forbidden access
 * 
 * @param message - Custom message
 * @returns ApiErrorResponse
 */
export function forbiddenResponse(message: string = 'Access forbidden'): ApiErrorResponse {
  return errorResponse(
    ErrorCodes.PERMISSION_DENIED,
    message,
    [{ message: 'You do not have the required permissions for this action' }]
  );
}

/**
 * Create error response for conflict (e.g., duplicate resource)
 * 
 * @param resource - Resource name
 * @param field - Field that caused conflict
 * @returns ApiErrorResponse
 */
export function conflictResponse(resource: string, field?: string): ApiErrorResponse {
  const message = field
    ? `${resource} with this ${field} already exists`
    : `${resource} already exists`;

  return errorResponse(
    ErrorCodes.RESOURCE_CONFLICT,
    message,
    [{ field, message: 'This value is already in use' }]
  );
}

/**
 * Create error response for bad request
 * 
 * @param message - Error message
 * @param details - Optional error details
 * @returns ApiErrorResponse
 */
export function badRequestResponse(message: string, details?: ApiErrorDetail[]): ApiErrorResponse {
  return errorResponse(
    ErrorCodes.VALIDATION_ERROR,
    message,
    details
  );
}

/**
 * Create error response for internal server error
 * 
 * @param message - Error message
 * @param error - Original error object
 * @returns ApiErrorResponse
 */
export function internalErrorResponse(message: string = 'An unexpected error occurred', error?: Error): ApiErrorResponse {
  return errorResponse(
    ErrorCodes.INTERNAL_ERROR,
    message,
    error ? [{ message: error.message }] : undefined,
    error?.stack
  );
}

/**
 * Aggregate multiple errors into a single response
 * 
 * @param errors - Array of error objects
 * @returns ApiErrorResponse with aggregated errors
 */
export function aggregateErrors(errors: Array<{ field?: string; message: string; code?: string }>): ApiErrorResponse {
  const details: ApiErrorDetail[] = errors.map(err => ({
    field: err.field,
    message: err.message,
    code: err.code,
  }));

  return errorResponse(
    ErrorCodes.VALIDATION_ERROR,
    `${errors.length} validation error(s) occurred`,
    details
  );
}

/**
 * Format Prisma error to user-friendly response
 * 
 * @param error - Prisma error
 * @returns ApiErrorResponse
 */
export function prismaErrorResponse(error: any): ApiErrorResponse {
  // Unique constraint violation
  if (error.code === 'P2002') {
    const field = error.meta?.target?.[0] || 'field';
    return conflictResponse('Resource', field);
  }

  // Record not found
  if (error.code === 'P2025') {
    return notFoundResponse('Resource');
  }

  // Foreign key constraint violation
  if (error.code === 'P2003') {
    return badRequestResponse('Invalid reference to related resource');
  }

  // Default Prisma error
  return internalErrorResponse('Database operation failed', error);
}
