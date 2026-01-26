/**
 * API Request and Response Types
 * Standard API response formats
 */

/**
 * Standard API success response
 */
export interface ApiSuccessResponse<T = any> {
  success: true;
  message?: string;
  data: T;
  timestamp: string;
}

/**
 * API error detail
 */
export interface ApiErrorDetail {
  field?: string;
  message: string;
  code?: string;
  [key: string]: any;
}

/**
 * Standard API error response
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
    stack?: string;
  };
  timestamp: string;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Paginated API response
 */
export interface PaginatedApiResponse<T = any> {
  success: true;
  message?: string;
  data: T[];
  meta: PaginationMeta;
  timestamp: string;
}

/**
 * Pagination query parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

/**
 * File upload response
 */
export interface FileUploadResponse {
  id: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  uploaded_at: string;
}

/**
 * Notification response
 */
export interface NotificationResponse {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  channels: string[];
  is_read: boolean;
  read_at?: string;
  created_at: string;
}

/**
 * Dashboard statistics response
 */
export interface DashboardStatsResponse {
  total_students: number;
  verified_students: number;
  placed_students: number;
  total_recruiters: number;
  approved_recruiters: number;
  total_jobs: number;
  active_jobs: number;
  total_applications: number;
  pending_approvals: {
    recruiters: number;
    jobs: number;
    applications: number;
    verifications: number;
  };
}

/**
 * Department statistics response
 */
export interface DepartmentStatsResponse {
  department_id: string;
  department_name: string;
  total_students: number;
  verified_students: number;
  placed_students: number;
  placement_percentage: number;
  average_ctc: number;
  highest_ctc: number;
}
