/**
 * Recruiter Controller
 * 
 * Handles all recruiter-related operations:
 * - Registration wizard (6 endpoints)
 * - Profile management (2 endpoints)
 * - Job posting wizard (10 endpoints)
 * - Job management (3 endpoints)
 * - Application management (2 endpoints)
 * - Dashboard (1 endpoint)
 */

import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { errorResponse, successResponse } from '../utils/response.util';
import { ERROR_CODES, UserType, NotificationType } from 'placement-system-shared';
import { generateTokenPair } from '../utils/jwt.util';
import { createNotification } from '../services/notification.service';
import { sendNotificationEmail } from '../services/email.service';
import {
  validateProfileCompletion,
  encryptSensitiveData,
  isEmailTaken,
  isCompanyNameTaken,
  isGstNumberTaken,
  isCinNumberTaken,
  isPanNumberTaken,
  isPocMobileTaken,
  getRecruiterProfile
} from '../services/recruiter.service';
import {
  generateJobPostingNumber,
  validateJobCompletion,
  verifyRecruiterOwnership,
  getJobStatistics,
  getApplicationStatistics,
  getRecentJobs,
  getRecentApplications
} from '../services/job.service';
import {
  recruiterRegistrationSchema,
  companyDetailsSchema,
  legalDetailsSchema,
  pocDetailsSchema,
  documentsSchema,
  profileSubmissionSchema,
  jobListQuerySchema,
  applicationListQuerySchema,
  applicationStatusUpdateSchema
} from '../validators/recruiter.validator';
import {
  createDraftJobSchema,
  jobDetailsSchema,
  jobSkillsSchema,
  jobLocationSchema,
  jobEligibilitySchema,
  jobCompensationSchema,
  jobProcessSchema,
  jobBondSchema,
  jobSettingsSchema,
  jobSubmissionSchema
} from '../validators/job.validator';
import log from '../config/logger';

const prisma = new PrismaClient();

// ============================================
// REGISTRATION WIZARD
// ============================================

/**
 * Start recruiter registration
 * POST /api/v1/auth/recruiter/register
 */
export const registerRecruiter = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Validate request body
    const validatedData = recruiterRegistrationSchema.parse(req.body);
    
    // Check if email already exists
    if (await isEmailTaken(validatedData.email)) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'Email already registered'
        )
      );
      return;
    }
    
    // Check if company name already exists
    if (await isCompanyNameTaken(validatedData.company_name)) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'Company name already registered'
        )
      );
      return;
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(validatedData.password, 12);
    
    // Create recruiter
    const recruiter = await prisma.recruiter.create({
      data: {
        email: validatedData.email,
        password_hash: passwordHash,
        company_name: validatedData.company_name,
        status: 'DRAFT'
      }
    });
    
    // Generate tokens
    const { accessToken, refreshToken } = generateTokenPair({
      userId: recruiter.id,
      email: recruiter.email,
      userType: UserType.RECRUITER
    });
    
    log.info('Recruiter registration started', {
      recruiter_id: recruiter.id,
      email: recruiter.email,
      company_name: recruiter.company_name
    });
    
    // Send welcome email (async)
    sendNotificationEmail(
      recruiter.email,
      'Welcome to College Placement System',
      `Welcome! Please complete your profile to start posting jobs.`
    ).catch(err => log.error('Failed to send welcome email', { error: err }));
    
    res.status(201).json(
      successResponse(
        {
          recruiter: {
            id: recruiter.id,
            email: recruiter.email,
            company_name: recruiter.company_name,
            status: recruiter.status,
            created_at: recruiter.created_at
          },
          tokens: {
            access_token: accessToken,
            refresh_token: refreshToken
          }
        },
        'Registration started successfully. Complete your profile to continue.'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in registerRecruiter', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update company details
 * PUT /api/v1/recruiter/profile/company
 */
export const updateCompanyDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const validatedData = companyDetailsSchema.parse(req.body);
    
    // Check if company name is taken (if changed)
    const currentRecruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
      select: { company_name: true }
    });
    
    if (
      validatedData.company_name !== currentRecruiter?.company_name &&
      await isCompanyNameTaken(validatedData.company_name, recruiterId)
    ) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'Company name already registered'
        )
      );
      return;
    }
    
    // Update recruiter
    const recruiter = await prisma.recruiter.update({
      where: { id: recruiterId },
      data: validatedData
    });
    
    log.info('Company details updated', {
      recruiter_id: recruiterId,
      company_name: recruiter.company_name
    });
    
    res.json(
      successResponse(
        {
          company_details: {
            company_name: recruiter.company_name,
            company_website: recruiter.company_website,
            industry: recruiter.industry,
            company_size: recruiter.company_size,
            headquarters_city: recruiter.headquarters_city,
            headquarters_state: recruiter.headquarters_state,
            headquarters_country: recruiter.headquarters_country,
            year_established: recruiter.year_established,
            company_logo_url: recruiter.company_logo_url
          }
        },
        'Company details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateCompanyDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update legal details
 * PUT /api/v1/recruiter/profile/legal
 */
export const updateLegalDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const validatedData = legalDetailsSchema.parse(req.body);
    
    // Check uniqueness of GST, CIN, PAN
    if (await isGstNumberTaken(validatedData.gst_number, recruiterId)) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'GST number already registered'
        )
      );
      return;
    }
    
    if (validatedData.cin_number && await isCinNumberTaken(validatedData.cin_number, recruiterId)) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'CIN number already registered'
        )
      );
      return;
    }
    
    if (await isPanNumberTaken(validatedData.pan_number, recruiterId)) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'PAN number already registered'
        )
      );
      return;
    }
    
    // Encrypt sensitive data
    const encryptedData = encryptSensitiveData({
      gst_number: validatedData.gst_number,
      cin_number: validatedData.cin_number,
      pan_number: validatedData.pan_number
    });
    
    // Update recruiter
    const recruiter = await prisma.recruiter.update({
      where: { id: recruiterId },
      data: {
        ...encryptedData,
        registration_cert_url: validatedData.registration_cert_url
      }
    });
    
    log.info('Legal details updated', {
      recruiter_id: recruiterId,
      has_gst: !!recruiter.gst_number,
      has_cin: !!recruiter.cin_number,
      has_pan: !!recruiter.pan_number
    });
    
    res.json(
      successResponse(
        {
          legal_details: {
            has_gst: !!recruiter.gst_number,
            has_cin: !!recruiter.cin_number,
            has_pan: !!recruiter.pan_number,
            registration_cert_url: recruiter.registration_cert_url
          }
        },
        'Legal details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateLegalDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update POC details
 * PUT /api/v1/recruiter/profile/poc
 */
export const updatePocDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const validatedData = pocDetailsSchema.parse(req.body);
    
    // Check if POC mobile is taken
    if (await isPocMobileTaken(validatedData.poc_mobile, recruiterId)) {
      res.status(409).json(
        errorResponse(
          ERROR_CODES.RESOURCE_CONFLICT,
          'POC mobile number already registered'
        )
      );
      return;
    }
    
    // Update recruiter
    const recruiter = await prisma.recruiter.update({
      where: { id: recruiterId },
      data: validatedData
    });
    
    log.info('POC details updated', {
      recruiter_id: recruiterId,
      poc_name: recruiter.poc_name
    });
    
    res.json(
      successResponse(
        {
          poc_details: {
            poc_name: recruiter.poc_name,
            poc_designation: recruiter.poc_designation,
            poc_department: recruiter.poc_department,
            poc_mobile: recruiter.poc_mobile,
            poc_linkedin: recruiter.poc_linkedin
          }
        },
        'POC details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updatePocDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update documents
 * PUT /api/v1/recruiter/profile/documents
 */
export const updateDocuments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const validatedData = documentsSchema.parse(req.body);
    
    // Update recruiter
    const recruiter = await prisma.recruiter.update({
      where: { id: recruiterId },
      data: validatedData
    });
    
    log.info('Documents updated', {
      recruiter_id: recruiterId,
      has_authorization_letter: !!recruiter.authorization_letter_url,
      has_company_logo: !!recruiter.company_logo_url
    });
    
    res.json(
      successResponse(
        {
          documents: {
            authorization_letter_url: recruiter.authorization_letter_url,
            company_logo_url: recruiter.company_logo_url
          }
        },
        'Documents uploaded successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateDocuments', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Submit profile for approval
 * POST /api/v1/recruiter/profile/submit
 */
export const submitProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const validatedData = profileSubmissionSchema.parse(req.body);
    
    // Get recruiter and validate completion
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId }
    });
    
    if (!recruiter) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter not found'
        )
      );
      return;
    }
    
    // Check if already submitted
    if (recruiter.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          `Profile already ${recruiter.status.toLowerCase().replace('_', ' ')}`
        )
      );
      return;
    }
    
    // Validate profile completion
    const missingFields = validateProfileCompletion(recruiter);
    if (missingFields.length > 0) {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INCOMPLETE_PROFILE,
          'Profile is incomplete',
          { missing_fields: missingFields }
        )
      );
      return;
    }
    
    // Submit profile using transaction
    const updated = await prisma.$transaction(async (tx) => {
      // Update recruiter status
      const updatedRecruiter = await tx.recruiter.update({
        where: { id: recruiterId },
        data: {
          status: 'PENDING_APPROVAL'
        }
      });
      
      // Create notification for TPO Admin
      await tx.notification.create({
        data: {
          user_id: recruiterId,
          user_type: 'TPO_ADMIN',
          type: NotificationType.RECRUITER_APPROVAL_PENDING,
          title: 'New Recruiter Registration',
          message: `${recruiter.company_name} has submitted their profile for approval`,
          data: { recruiter_id: recruiterId },
          channels: ['IN_APP', 'EMAIL'],
          is_read: false
        }
      });
      
      return updatedRecruiter;
    });
    
    log.info('Recruiter profile submitted for approval', {
      recruiter_id: recruiterId,
      company_name: recruiter.company_name
    });
    
    // Send acknowledgment email (async)
    sendNotificationEmail(
      recruiter.email,
      'Profile Submitted for Approval',
      'Your profile has been submitted for approval. You will be notified once approved.'
    ).catch(err => log.error('Failed to send email', { error: err }));
    
    res.json(
      successResponse(
        {
          recruiter_id: updated.id,
          status: updated.status,
          submitted_at: updated.updated_at
        },
        'Profile submitted successfully. You will be notified once approved.'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in submitProfile', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// PROFILE MANAGEMENT
// ============================================

/**
 * Get recruiter profile
 * GET /api/v1/recruiter/profile
 */
export const getProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    
    const profile = await getRecruiterProfile(recruiterId);
    
    if (!profile) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter profile not found'
        )
      );
      return;
    }
    
    res.json(
      successResponse(profile, 'Profile retrieved successfully')
    );
  } catch (error) {
    log.error('Error in getProfile', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Get profile completion status
 * GET /api/v1/recruiter/profile/completion
 */
export const getProfileCompletion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId }
    });
    
    if (!recruiter) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter not found'
        )
      );
      return;
    }
    
    const missingFields = validateProfileCompletion(recruiter);
    const completedSections: string[] = [];
    const pendingSections: string[] = [];
    
    // Determine completed and pending sections
    if (recruiter.company_website && recruiter.industry && recruiter.company_size) {
      completedSections.push('company_details');
    } else {
      pendingSections.push('company_details');
    }
    
    if (recruiter.gst_number && recruiter.pan_number && recruiter.registration_cert_url) {
      completedSections.push('legal_details');
    } else {
      pendingSections.push('legal_details');
    }
    
    if (recruiter.poc_name && recruiter.poc_designation && recruiter.poc_mobile) {
      completedSections.push('poc_details');
    } else {
      pendingSections.push('poc_details');
    }
    
    if (recruiter.authorization_letter_url) {
      completedSections.push('documents');
    } else {
      pendingSections.push('documents');
    }
    
    const canSubmit = missingFields.length === 0;
    
    res.json(
      successResponse(
        {
          completed_sections: completedSections,
          pending_sections: pendingSections,
          missing_fields: missingFields,
          can_submit: canSubmit
        },
        'Profile completion status retrieved'
      )
    );
  } catch (error) {
    log.error('Error in getProfileCompletion', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// JOB POSTING WIZARD
// ============================================

/**
 * Create draft job
 * POST /api/v1/recruiter/jobs
 */
export const createDraftJob = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const validatedData = createDraftJobSchema.parse(req.body);
    
    // Generate job posting number
    const jobPostingNumber = await generateJobPostingNumber();
    
    // Create job
    const job = await prisma.jobPosting.create({
      data: {
        recruiter_id: recruiterId,
        job_posting_number: jobPostingNumber,
        job_title: validatedData.job_title,
        status: 'DRAFT',
        // Set default values for required fields
        employment_type: 'FULL_TIME',
        job_description: '',
        required_skills: [],
        preferred_skills: [],
        work_mode: 'ONSITE',
        allowed_branches: [],
        graduation_years: [],
        eligible_degrees: [],
        total_ctc: 0,
        total_rounds: 0,
        round_details: {},
        has_bond: false,
        number_of_openings: 1,
        application_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        auto_close: true
      }
    });
    
    log.info('Job draft created', {
      job_id: job.id,
      job_posting_number: job.job_posting_number,
      recruiter_id: recruiterId,
      job_title: job.job_title
    });
    
    res.status(201).json(
      successResponse(
        {
          job_id: job.id,
          job_posting_number: job.job_posting_number,
          job_title: job.job_title,
          status: job.status,
          created_at: job.created_at
        },
        'Job draft created successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in createDraftJob', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job details
 * PUT /api/v1/recruiter/jobs/:id/details
 */
export const updateJobDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobDetailsSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    // Only allow updates for DRAFT jobs
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    const updated = await prisma.jobPosting.update({
      where: { id: jobId },
      data: validatedData
    });
    
    log.info('Job details updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { job_details: validatedData },
        'Job details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job skills
 * PUT /api/v1/recruiter/jobs/:id/skills
 */
export const updateJobSkills = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobSkillsSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: validatedData
    });
    
    log.info('Job skills updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { skills: validatedData },
        'Skills saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobSkills', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job location
 * PUT /api/v1/recruiter/jobs/:id/location
 */
export const updateJobLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobLocationSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: validatedData
    });
    
    log.info('Job location updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { location: validatedData },
        'Location details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobLocation', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job eligibility
 * PUT /api/v1/recruiter/jobs/:id/eligibility
 */
export const updateJobEligibility = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobEligibilitySchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: validatedData
    });
    
    log.info('Job eligibility updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { eligibility: validatedData },
        'Eligibility criteria saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobEligibility', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job compensation
 * PUT /api/v1/recruiter/jobs/:id/compensation
 */
export const updateJobCompensation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobCompensationSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: validatedData
    });
    
    log.info('Job compensation updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { compensation: validatedData },
        'Compensation details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobCompensation', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job selection process
 * PUT /api/v1/recruiter/jobs/:id/process
 */
export const updateJobProcess = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobProcessSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: {
        total_rounds: validatedData.total_rounds,
        round_details: validatedData.round_details,
        expected_timeline: validatedData.expected_timeline,
        interview_mode: validatedData.interview_mode
      }
    });
    
    log.info('Job selection process updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { process: validatedData },
        'Selection process saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobProcess', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job bond details
 * PUT /api/v1/recruiter/jobs/:id/bond
 */
export const updateJobBond = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobBondSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: validatedData
    });
    
    log.info('Job bond details updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { bond: validatedData },
        'Bond details saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobBond', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update job application settings
 * PUT /api/v1/recruiter/jobs/:id/settings
 */
export const updateJobSettings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobSettingsSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only update draft jobs'
        )
      );
      return;
    }
    
    // Update job
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: {
        number_of_openings: validatedData.number_of_openings,
        application_deadline: new Date(validatedData.application_deadline),
        auto_close: validatedData.auto_close,
        additional_instructions: validatedData.additional_instructions
      }
    });
    
    log.info('Job settings updated', {
      job_id: jobId,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        { settings: validatedData },
        'Application settings saved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateJobSettings', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Submit job for approval
 * POST /api/v1/recruiter/jobs/:id/submit
 */
export const submitJob = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    const validatedData = jobSubmissionSchema.parse(req.body);
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          `Job already ${job.status.toLowerCase().replace('_', ' ')}`
        )
      );
      return;
    }
    
    // Validate job completion
    const missingFields = validateJobCompletion(job);
    if (missingFields.length > 0) {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INCOMPLETE_PROFILE,
          'Job posting is incomplete',
          { missing_fields: missingFields }
        )
      );
      return;
    }

    // Get recruiter info for notifications
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
      select: { company_name: true, email: true }
    });
    
    // Submit job using transaction
    const updated = await prisma.$transaction(async (tx) => {
      // Update job status
      const updatedJob = await tx.jobPosting.update({
        where: { id: jobId },
        data: {
          status: 'PENDING_APPROVAL'
        }
      });
      
      // Create notification for TPO Admin
      await tx.notification.create({
        data: {
          user_id: recruiterId,
          user_type: 'TPO_ADMIN',
          type: NotificationType.JOB_APPROVAL_PENDING,
          title: 'New Job Posting',
          message: `${job.job_title} by ${recruiter?.company_name || 'Unknown Company'} requires approval`,
          data: { job_id: jobId },
          channels: ['IN_APP', 'EMAIL'],
          is_read: false
        }
      });
      
      return updatedJob;
    });
    
    log.info('Job submitted for approval', {
      job_id: jobId,
      job_posting_number: job.job_posting_number,
      recruiter_id: recruiterId
    });
    
    // Send acknowledgment email (async)
    sendNotificationEmail(
      recruiter?.email || '',
      'Job Posted Successfully',
      `Your job posting "${job.job_title}" has been submitted for approval.`
    ).catch(err => log.error('Failed to send email', { error: err }));
    
    res.json(
      successResponse(
        {
          job_id: updated.id,
          job_posting_number: updated.job_posting_number,
          status: updated.status,
          submitted_at: updated.updated_at
        },
        'Job posted successfully and sent for approval'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in submitJob', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// JOB MANAGEMENT
// ============================================

/**
 * List all jobs
 * GET /api/v1/recruiter/jobs
 */
export const listJobs = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const query = jobListQuerySchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      status: req.query.status,
      sort_by: req.query.sort_by || 'created_at',
      order: req.query.order || 'desc'
    });
    
    const skip = (query.page - 1) * query.limit;
    
    // Build where clause
    const where: any = {
      recruiter_id: recruiterId,
      deleted_at: null
    };
    
    if (query.status) {
      where.status = query.status;
    }
    
    // Get jobs and total count
    const [jobs, total] = await Promise.all([
      prisma.jobPosting.findMany({
        where,
        select: {
          id: true,
          job_posting_number: true,
          job_title: true,
          employment_type: true,
          total_ctc: true,
          number_of_openings: true,
          application_deadline: true,
          status: true,
          created_at: true,
          _count: {
            select: {
              applications: true
            }
          }
        },
        orderBy: {
          [query.sort_by]: query.order
        },
        skip,
        take: query.limit
      }),
      prisma.jobPosting.count({ where })
    ]);
    
    // Get statistics
    const statistics = await getJobStatistics(recruiterId);
    
    res.json(
      successResponse(
        {
          jobs: jobs.map(job => ({
            ...job,
            applications_count: job._count.applications
          })),
          pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
          },
          statistics
        },
        'Jobs retrieved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in listJobs', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Get job details
 * GET /api/v1/recruiter/jobs/:id
 */
export const getJobDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    
    // Verify ownership and get job
    const job = await prisma.jobPosting.findFirst({
      where: {
        id: jobId,
        recruiter_id: recruiterId,
        deleted_at: null
      },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    });
    
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    const { _count, ...jobData } = job;
    
    res.json(
      successResponse(
        {
          ...jobData,
          applications_count: _count.applications
        },
        'Job details retrieved successfully'
      )
    );
  } catch (error) {
    log.error('Error in getJobDetails', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Delete draft job
 * DELETE /api/v1/recruiter/jobs/:id
 */
export const deleteDraftJob = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    // Only allow deletion of DRAFT jobs
    if (job.status !== 'DRAFT') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.INVALID_OPERATION,
          'Can only delete draft jobs'
        )
      );
      return;
    }
    
    // Soft delete
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: {
        deleted_at: new Date()
      }
    });
    
    log.info('Job draft deleted', {
      job_id: jobId,
      job_posting_number: job.job_posting_number,
      recruiter_id: recruiterId
    });
    
    res.json(
      successResponse(
        {
          job_id: jobId,
          deleted_at: new Date()
        },
        'Job draft deleted successfully'
      )
    );
  } catch (error) {
    log.error('Error in deleteDraftJob', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// APPLICATION MANAGEMENT
// ============================================

/**
 * View applications for a job
 * GET /api/v1/recruiter/jobs/:id/applications
 */
export const viewApplications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const jobId = req.params.id;
    
    const query = applicationListQuerySchema.parse({
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
      status: req.query.status,
      round: req.query.round ? parseInt(req.query.round as string) : undefined,
      sort_by: req.query.sort_by || 'application_date',
      order: req.query.order || 'desc'
    });
    
    // Verify ownership
    const job = await verifyRecruiterOwnership(recruiterId, jobId);
    if (!job) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Job not found'
        )
      );
      return;
    }
    
    const skip = (query.page - 1) * query.limit;
    
    // Build where clause
    const where: any = {
      job_id: jobId,
      tpo_approved: true // Only show TPO-approved applications
    };
    
    if (query.status) {
      where.status = query.status;
    }
    
    if (query.round) {
      where.current_round = query.round;
    }
    
    // Determine sort field
    let orderBy: any = {};
    if (query.sort_by === 'student_name') {
      orderBy = {
        student: {
          first_name: query.order
        }
      };
    } else if (query.sort_by === 'current_cgpa') {
      orderBy = {
        student: {
          education: {
            current_cgpa: query.order
          }
        }
      };
    } else {
      orderBy = {
        [query.sort_by]: query.order
      };
    }
    
    // Get applications and total count
    const [applications, total] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        select: {
          id: true,
          application_id: true,
          status: true,
          current_round: true,
          application_date: true,
          resume_id: true,
          student: {
            select: {
              id: true,
              urn: true,
              first_name: true,
              last_name: true,
              email: true,
              mobile: true,
              current_year: true,
              expected_year_of_passing: true,
              department: {
                select: {
                  name: true
                }
              },
              education: {
                select: {
                  current_cgpa: true,
                  current_backlogs: true
                }
              }
            }
          }
        },
        orderBy,
        skip,
        take: query.limit
      }),
      prisma.jobApplication.count({ where })
    ]);
    
    // Get statistics
    const allApplications = await prisma.jobApplication.findMany({
      where: { job_id: jobId },
      select: { status: true }
    });
    
    const statistics = {
      total_applications: allApplications.length,
      pending: allApplications.filter(a => a.status === 'PENDING').length,
      shortlisted: allApplications.filter(a => a.status === 'SHORTLISTED').length,
      in_progress: allApplications.filter(a => a.status === 'IN_PROGRESS').length,
      offered: allApplications.filter(a => a.status === 'OFFERED').length,
      selected: allApplications.filter(a => a.status === 'SELECTED').length,
      rejected: allApplications.filter(a => a.status === 'REJECTED').length,
      withdrawn: allApplications.filter(a => a.status === 'WITHDRAWN').length
    };
    
    res.json(
      successResponse(
        {
          applications: applications.map(app => ({
            id: app.id,
            application_id: app.application_id,
            student: {
              id: app.student.id,
              urn: app.student.urn,
              first_name: app.student.first_name,
              last_name: app.student.last_name,
              email: app.student.email,
              mobile: app.student.mobile,
              department: app.student.department.name,
              current_year: app.student.current_year,
              current_cgpa: app.student.education?.current_cgpa,
              current_backlogs: app.student.education?.current_backlogs,
              expected_year_of_passing: app.student.expected_year_of_passing
            },
            status: app.status,
            current_round: app.current_round,
            application_date: app.application_date,
            resume_id: app.resume_id
          })),
          pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
          },
          statistics
        },
        'Applications retrieved successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in viewApplications', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

/**
 * Update application status
 * PUT /api/v1/recruiter/applications/:id/status
 */
export const updateApplicationStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    const applicationId = req.params.id;
    const validatedData = applicationStatusUpdateSchema.parse(req.body);
    
    // Get application and verify job ownership
    const application = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
      include: {
        job: {
          select: {
            id: true,
            recruiter_id: true,
            job_title: true,
            recruiter: {
              select: {
                company_name: true
              }
            }
          }
        },
        student: {
          select: {
            id: true,
            first_name: true,
            last_name: true
          }
        }
      }
    });
    
    if (!application) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    if (application.job.recruiter_id !== recruiterId) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Application not found'
        )
      );
      return;
    }
    
    const oldStatus = application.status;
    
    // Update application using transaction
    await prisma.$transaction(async (tx) => {
      // Update application
      await tx.jobApplication.update({
        where: { id: applicationId },
        data: {
          status: validatedData.status,
          current_round: validatedData.current_round,
          updated_at: new Date()
        }
      });
      
      // Update round status if round is specified
      if (validatedData.current_round) {
        await tx.applicationRound.updateMany({
          where: {
            application_id: applicationId,
            round_number: validatedData.current_round
          },
          data: {
            status: validatedData.status === 'SHORTLISTED' ? 'SELECTED' : 
                    validatedData.status === 'REJECTED' ? 'REJECTED' : 'COMPLETED'
          }
        });
      }
      
      // Create notification for student
      await tx.notification.create({
        data: {
          user_id: application.student.id,
          user_type: 'STUDENT',
          type: 'APPLICATION_STATUS_UPDATE',
          title: 'Application Status Updated',
          message: `Your application for ${application.job.job_title} at ${application.job.recruiter.company_name} has been ${validatedData.status.toLowerCase()}`,
          data: {
            application_id: applicationId,
            status: validatedData.status,
            feedback: validatedData.feedback
          },
          channels: ['IN_APP', 'EMAIL'],
          is_read: false
        }
      });
    });
    
    log.info('Application status updated', {
      application_id: applicationId,
      job_id: application.job.id,
      student_id: application.student.id,
      old_status: oldStatus,
      new_status: validatedData.status,
      updated_by: recruiterId
    });
    
    res.json(
      successResponse(
        {
          application_id: applicationId,
          status: validatedData.status,
          current_round: validatedData.current_round,
          updated_at: new Date()
        },
        'Application status updated successfully'
      )
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json(
        errorResponse(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          error.errors
        )
      );
      return;
    }
    
    log.error('Error in updateApplicationStatus', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};

// ============================================
// DASHBOARD
// ============================================

/**
 * Get recruiter dashboard
 * GET /api/v1/recruiter/dashboard
 */
export const getDashboard = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const recruiterId = req.user!.id;
    
    // Get recruiter profile
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
      select: {
        status: true,
        approved_at: true
      }
    });
    
    if (!recruiter) {
      res.status(404).json(
        errorResponse(
          ERROR_CODES.RESOURCE_NOT_FOUND,
          'Recruiter not found'
        )
      );
      return;
    }
    
    // Get statistics
    const [jobStats, appStats, recentJobs, recentApplications] = await Promise.all([
      getJobStatistics(recruiterId),
      getApplicationStatistics(recruiterId),
      getRecentJobs(recruiterId, 5),
      getRecentApplications(recruiterId, 10)
    ]);
    
    res.json(
      successResponse(
        {
          profile: {
            status: recruiter.status,
            approved_at: recruiter.approved_at
          },
          jobs: jobStats,
          applications: appStats,
          recent_jobs: recentJobs,
          recent_applications: recentApplications
        },
        'Dashboard data retrieved successfully'
      )
    );
  } catch (error) {
    log.error('Error in getDashboard', { error });
    res.status(500).json(
      errorResponse(ERROR_CODES.INTERNAL_ERROR, 'Internal server error')
    );
  }
};
