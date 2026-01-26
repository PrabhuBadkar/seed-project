/**
 * Recruiter Routes
 * 
 * All routes for recruiter operations
 */

import { Router } from 'express';
import { UserType } from 'placement-system-shared';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { requireApprovedRecruiter } from '../middleware/recruiter-status.middleware';
import {
  // Registration wizard
  updateCompanyDetails,
  updateLegalDetails,
  updatePocDetails,
  updateDocuments,
  submitProfile,
  // Profile management
  getProfile,
  getProfileCompletion,
  // Job posting wizard
  createDraftJob,
  updateJobDetails,
  updateJobSkills,
  updateJobLocation,
  updateJobEligibility,
  updateJobCompensation,
  updateJobProcess,
  updateJobBond,
  updateJobSettings,
  submitJob,
  // Job management
  listJobs,
  getJobDetails,
  deleteDraftJob,
  // Application management
  viewApplications,
  updateApplicationStatus,
  // Dashboard
  getDashboard
} from '../controllers/recruiter.controller';

const router = Router();

// All routes require authentication and RECRUITER role
router.use(authenticate);
router.use(requireRole([UserType.RECRUITER]));

// ============================================
// REGISTRATION WIZARD
// ============================================

// Step 1: Company details
router.put('/profile/company', updateCompanyDetails);

// Step 2: Legal details (GST, CIN, PAN)
router.put('/profile/legal', updateLegalDetails);

// Step 3: POC details
router.put('/profile/poc', updatePocDetails);

// Step 4: Documents
router.put('/profile/documents', updateDocuments);

// Step 5: Submit for approval
router.post('/profile/submit', submitProfile);

// ============================================
// PROFILE MANAGEMENT
// ============================================

// Get current profile
router.get('/profile', getProfile);

// Get profile completion status
router.get('/profile/completion', getProfileCompletion);

// ============================================
// JOB POSTING WIZARD
// (Requires approved recruiter)
// ============================================

// Create draft job
router.post('/jobs', requireApprovedRecruiter, createDraftJob);

// Step 1: Job details
router.put('/jobs/:id/details', requireApprovedRecruiter, updateJobDetails);

// Step 2: Required skills
router.put('/jobs/:id/skills', requireApprovedRecruiter, updateJobSkills);

// Step 3: Work location
router.put('/jobs/:id/location', requireApprovedRecruiter, updateJobLocation);

// Step 4: Eligibility criteria
router.put('/jobs/:id/eligibility', requireApprovedRecruiter, updateJobEligibility);

// Step 5: Compensation details
router.put('/jobs/:id/compensation', requireApprovedRecruiter, updateJobCompensation);

// Step 6: Selection process
router.put('/jobs/:id/process', requireApprovedRecruiter, updateJobProcess);

// Step 7: Bond details
router.put('/jobs/:id/bond', requireApprovedRecruiter, updateJobBond);

// Step 8: Application settings
router.put('/jobs/:id/settings', requireApprovedRecruiter, updateJobSettings);

// Submit job for approval
router.post('/jobs/:id/submit', requireApprovedRecruiter, submitJob);

// ============================================
// JOB MANAGEMENT
// (Requires approved recruiter)
// ============================================

// List all jobs (with filters)
router.get('/jobs', requireApprovedRecruiter, listJobs);

// Get job details
router.get('/jobs/:id', requireApprovedRecruiter, getJobDetails);

// Delete draft job
router.delete('/jobs/:id', requireApprovedRecruiter, deleteDraftJob);

// ============================================
// APPLICATION MANAGEMENT
// (Requires approved recruiter)
// ============================================

// View applications for a job
router.get('/jobs/:id/applications', requireApprovedRecruiter, viewApplications);

// Update application status
router.put('/applications/:id/status', requireApprovedRecruiter, updateApplicationStatus);

// ============================================
// DASHBOARD
// (Requires approved recruiter)
// ============================================

// Get recruiter dashboard
router.get('/dashboard', requireApprovedRecruiter, getDashboard);

export default router;
