/**
 * Job Application Routes
 * 
 * All routes for job application operations
 */

import { Router } from 'express';
import { UserType } from 'placement-system-shared';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import {
  // Job discovery
  listJobs,
  viewJobDetails,
  // Eligibility & Application
  checkJobEligibility,
  applyToJob,
  listMyApplications,
  // Application management
  getApplicationDetails,
  getApplicationRounds,
  withdrawJobApplication
} from '../controllers/job-application.controller';

const router = Router();

// All routes require authentication and STUDENT role
router.use(authenticate);
router.use(requireRole([UserType.STUDENT]));

// ============================================
// JOB DISCOVERY
// ============================================

// List available jobs (with filters)
router.get('/jobs', listJobs);

// View job details
router.get('/jobs/:id', viewJobDetails);

// ============================================
// ELIGIBILITY & APPLICATION
// ============================================

// Check eligibility for a job
router.post('/jobs/:id/check-eligibility', checkJobEligibility);

// Submit job application
router.post('/jobs/:id/apply', applyToJob);

// List my applications (with filters)
router.get('/applications', listMyApplications);

// ============================================
// APPLICATION MANAGEMENT
// ============================================

// Get application details
router.get('/applications/:id', getApplicationDetails);

// Get application round status
router.get('/applications/:id/rounds', getApplicationRounds);

// Withdraw application
router.delete('/applications/:id', withdrawJobApplication);

export default router;
