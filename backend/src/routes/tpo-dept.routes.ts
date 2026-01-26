/**
 * TPO Department Routes
 * 
 * All TPO Department-related endpoints
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { UserType } from 'placement-system-shared';
import {
  listPendingVerifications,
  getVerificationDetails,
  approveVerification,
  rejectVerification,
} from '../controllers/tpo-dept.controller';

const router = Router();

// All routes require authentication and TPO_DEPT role
router.use(authenticate);
router.use(requireRole([UserType.TPO_DEPT]));

// ============================================
// VERIFICATION ENDPOINTS
// ============================================

/**
 * GET /api/v1/tpo-dept/verification/pending
 * List pending verification requests (paginated)
 */
router.get('/verification/pending', listPendingVerifications);

/**
 * GET /api/v1/tpo-dept/verification/:id
 * View verification request details
 */
router.get('/verification/:id', getVerificationDetails);

/**
 * POST /api/v1/tpo-dept/verification/:id/approve
 * Approve student profile verification
 */
router.post('/verification/:id/approve', approveVerification);

/**
 * POST /api/v1/tpo-dept/verification/:id/reject
 * Reject student profile verification
 */
router.post('/verification/:id/reject', rejectVerification);

export default router;
