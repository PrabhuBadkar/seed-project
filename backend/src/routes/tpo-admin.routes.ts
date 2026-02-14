/**
 * TPO Admin Routes
 * 
 * All routes for TPO admin operations
 */

import { Router } from 'express';
import { UserType } from 'placement-system-shared';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import {
  // Recruiter management
  getPendingRecruiters,
  approveRecruiterProfile,
  rejectRecruiterProfile,
  // Job management
  getPendingJobs,
  approveJobPosting,
  rejectJobPosting,
  // Application management
  getPendingApplications,
  approveJobApplication,
  rejectJobApplication,
  // Dashboard
  getDashboard
} from '../controllers/tpo-admin.controller';

const router = Router();

// All routes require authentication and TPO_ADMIN role
router.use(authenticate);
router.use(requireRole([UserType.TPO_ADMIN]));

// ============================================
// RECRUITER MANAGEMENT
// ============================================

// List pending recruiters
router.get('/recruiters/pending', getPendingRecruiters);

// Approve recruiter
router.post('/recruiters/:id/approve', approveRecruiterProfile);

// Reject recruiter
router.post('/recruiters/:id/reject', rejectRecruiterProfile);

// ============================================
// JOB MANAGEMENT
// ============================================

// List pending jobs
router.get('/jobs/pending', getPendingJobs);

// Approve job
router.post('/jobs/:id/approve', approveJobPosting);

// Reject job
router.post('/jobs/:id/reject', rejectJobPosting);

// ============================================
// APPLICATION MANAGEMENT
// ============================================

// List pending applications
router.get('/applications/pending', getPendingApplications);

// Approve application
router.post('/applications/:id/approve', approveJobApplication);

// Reject application
router.post('/applications/:id/reject', rejectJobApplication);

// ============================================
// DASHBOARD
// ============================================

// Get dashboard statistics
router.get('/dashboard', getDashboard);

export default router;
