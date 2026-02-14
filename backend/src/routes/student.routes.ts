/**
 * Student Routes
 * 
 * All student-related endpoints (23 total)
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { uploadDocument as uploadDocMiddleware, uploadResume as uploadResumeMiddleware } from '../middleware/upload.middleware';
import { UserType } from 'placement-system-shared';
import {
  // Profile Management (5 endpoints)
  getProfile,
  updatePersonalDetails,
  updateAcademicDetails,
  addEducationDetails,
  getProfileCompletion,
  // Skills & Projects (5 endpoints)
  addSkill,
  removeSkill,
  addProject,
  updateProject,
  deleteProject,
  // Documents & Resume (4 endpoints)
  uploadDocument,
  downloadDocument,
  uploadResume,
  downloadResume,
  // Verification (1 endpoint)
  requestVerification,
} from '../controllers/student.controller';
import {
  // Job discovery (2 endpoints)
  listJobs,
  viewJobDetails,
  // Eligibility & Application (3 endpoints)
  checkJobEligibility,
  applyToJob,
  listMyApplications,
  // Application management (3 endpoints)
  getApplicationDetails,
  getApplicationRounds,
  withdrawJobApplication
} from '../controllers/job-application.controller';

const router = Router();

// All routes require authentication and STUDENT role
router.use(authenticate);
router.use(requireRole([UserType.STUDENT]));

// ============================================
// PROFILE MANAGEMENT (5 endpoints)
// ============================================

/**
 * GET /api/v1/student/profile
 * Get own profile
 */
router.get('/profile', getProfile);

/**
 * PUT /api/v1/student/profile/personal
 * Update personal details (Stage 1 - 30%)
 */
router.put('/profile/personal', updatePersonalDetails);

/**
 * PUT /api/v1/student/profile/academic
 * Update academic details (Stage 2 - 30%)
 */
router.put('/profile/academic', updateAcademicDetails);

/**
 * POST /api/v1/student/profile/education
 * Add education details
 */
router.post('/profile/education', addEducationDetails);

/**
 * GET /api/v1/student/profile/completion
 * Get profile completion percentage
 */
router.get('/profile/completion', getProfileCompletion);

// ============================================
// SKILLS & PROJECTS (5 endpoints)
// ============================================

/**
 * POST /api/v1/student/skills
 * Add skill (Stage 3 - 40%)
 */
router.post('/skills', addSkill);

/**
 * DELETE /api/v1/student/skills/:id
 * Remove skill
 */
router.delete('/skills/:id', removeSkill);

/**
 * POST /api/v1/student/projects
 * Add project
 */
router.post('/projects', addProject);

/**
 * PUT /api/v1/student/projects/:id
 * Update project
 */
router.put('/projects/:id', updateProject);

/**
 * DELETE /api/v1/student/projects/:id
 * Delete project
 */
router.delete('/projects/:id', deleteProject);

// ============================================
// DOCUMENTS & RESUME (4 endpoints)
// ============================================

/**
 * POST /api/v1/student/documents
 * Upload document
 */
router.post('/documents', uploadDocMiddleware, uploadDocument);

/**
 * GET /api/v1/student/documents/:id
 * Download document
 */
router.get('/documents/:id', downloadDocument);

/**
 * POST /api/v1/student/resume/upload
 * Upload resume
 */
router.post('/resume/upload', uploadResumeMiddleware, uploadResume);

/**
 * GET /api/v1/student/resume/:id
 * Download resume
 */
router.get('/resume/:id', downloadResume);

// ============================================
// VERIFICATION (1 endpoint)
// ============================================

/**
 * POST /api/v1/student/verification/request
 * Submit for verification (60% required)
 */
router.post('/verification/request', requestVerification);

// ============================================
// JOB DISCOVERY (2 endpoints)
// ============================================

/**
 * GET /api/v1/student/jobs
 * List available jobs (with filters)
 */
router.get('/jobs', listJobs);

/**
 * GET /api/v1/student/jobs/:id
 * View job details
 */
router.get('/jobs/:id', viewJobDetails);

// ============================================
// ELIGIBILITY & APPLICATION (3 endpoints)
// ============================================

/**
 * POST /api/v1/student/jobs/:id/check-eligibility
 * Check if eligible for a job
 */
router.post('/jobs/:id/check-eligibility', checkJobEligibility);

/**
 * POST /api/v1/student/jobs/:id/apply
 * Submit job application
 */
router.post('/jobs/:id/apply', applyToJob);

/**
 * GET /api/v1/student/applications
 * List my applications (with filters)
 */
router.get('/applications', listMyApplications);

// ============================================
// APPLICATION MANAGEMENT (3 endpoints)
// ============================================

/**
 * GET /api/v1/student/applications/:id
 * Get application details
 */
router.get('/applications/:id', getApplicationDetails);

/**
 * GET /api/v1/student/applications/:id/rounds
 * Get application round status
 */
router.get('/applications/:id/rounds', getApplicationRounds);

/**
 * DELETE /api/v1/student/applications/:id
 * Withdraw application
 */
router.delete('/applications/:id', withdrawJobApplication);

export default router;
