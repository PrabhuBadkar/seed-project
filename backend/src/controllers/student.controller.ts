/**
 * Student Controller
 * 
 * Handles all student-related operations:
 * - Profile management (5 endpoints)
 * - Skills & Projects (5 endpoints)
 * - Documents & Resume (4 endpoints)
 * - Verification (1 endpoint)
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.util';
import log from '../config/logger';
import {
  calculateProfileCompletion,
  updateProfileCompletion,
  canRequestVerification,
} from '../services/profile-completion.service';
import {
  updatePersonalDetailsSchema,
  updateAcademicDetailsSchema,
  addEducationDetailsSchema,
  addSkillSchema,
  addProjectSchema,
  updateProjectSchema,
  uploadDocumentSchema,
} from '../validators/student.validator';
import { ZodError } from 'zod';

const prisma = new PrismaClient();

// ============================================
// PROFILE MANAGEMENT (5 endpoints)
// ============================================

/**
 * GET /api/v1/student/profile
 * Get own profile
 */
export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        department: true,
        education: true,
        skills: true,
        projects: true,
        experiences: true,
        certifications: true,
        documents: {
          select: {
            id: true,
            type: true,
            file_name: true,
            file_size: true,
            mime_type: true,
            uploaded_at: true,
          },
        },
        resumes: {
          select: {
            id: true,
            resume_type: true,
            file_name: true,
            file_size: true,
            is_default: true,
            created_at: true,
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Student profile not found')
      );
    }

    // Remove sensitive data
    const { password_hash, ...profileData } = student;

    res.status(200).json(
      successResponse(profileData, 'Profile retrieved successfully')
    );
  } catch (error: any) {
    log.error('Error fetching student profile:', error);
    next(error);
  }
}

/**
 * PUT /api/v1/student/profile/personal
 * Update personal details (Stage 1 - 30%)
 */
export async function updatePersonalDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    // Validate request body
    const validatedData = updatePersonalDetailsSchema.parse(req.body);

    // Update student
    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: {
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        father_name: validatedData.father_name,
        mother_name: validatedData.mother_name,
        date_of_birth: new Date(validatedData.date_of_birth),
        gender: validatedData.gender,
        category: validatedData.category,
        pwd: validatedData.pwd,
        address: validatedData.address,
        mobile: validatedData.mobile,
        alternate_mobile: validatedData.alternate_mobile,
      },
    });

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} updated personal details. Completion: ${completion}%`);

    res.status(200).json(
      successResponse(
        { 
          profile_completion: completion,
          updated_fields: Object.keys(validatedData),
        },
        'Personal details updated successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error updating personal details:', error);
    next(error);
  }
}

/**
 * PUT /api/v1/student/profile/academic
 * Update academic details (Stage 2 - 30%)
 */
export async function updateAcademicDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    // Validate request body
    const validatedData = updateAcademicDetailsSchema.parse(req.body);

    // Verify department exists
    const department = await prisma.department.findUnique({
      where: { id: validatedData.department_id },
    });

    if (!department) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Department not found')
      );
    }

    // Update student
    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: {
        department_id: validatedData.department_id,
        degree: validatedData.degree,
        year_of_admission: validatedData.year_of_admission,
        expected_year_of_passing: validatedData.expected_year_of_passing,
        current_year: validatedData.current_year,
      },
    });

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} updated academic details. Completion: ${completion}%`);

    res.status(200).json(
      successResponse(
        { 
          profile_completion: completion,
          updated_fields: Object.keys(validatedData),
        },
        'Academic details updated successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error updating academic details:', error);
    next(error);
  }
}

/**
 * POST /api/v1/student/profile/education
 * Add education details
 */
export async function addEducationDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    // Validate request body
    const validatedData = addEducationDetailsSchema.parse(req.body);

    // Check if education record exists
    const existingEducation = await prisma.studentEducation.findUnique({
      where: { student_id: studentId },
    });

    let education;
    if (existingEducation) {
      // Update existing record
      education = await prisma.studentEducation.update({
        where: { student_id: studentId },
        data: validatedData,
      });
    } else {
      // Create new record
      education = await prisma.studentEducation.create({
        data: {
          student_id: studentId,
          ...validatedData,
        },
      });
    }

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} added/updated education details. Completion: ${completion}%`);

    res.status(200).json(
      successResponse(
        { 
          education,
          profile_completion: completion,
        },
        'Education details saved successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error adding education details:', error);
    next(error);
  }
}

/**
 * GET /api/v1/student/profile/completion
 * Get profile completion percentage
 */
export async function getProfileCompletion(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    const completionData = await calculateProfileCompletion(studentId);

    res.status(200).json(
      successResponse(completionData, 'Profile completion retrieved successfully')
    );
  } catch (error: any) {
    log.error('Error fetching profile completion:', error);
    next(error);
  }
}

// ============================================
// SKILLS & PROJECTS (5 endpoints)
// ============================================

/**
 * POST /api/v1/student/skills
 * Add skill (Stage 3 - 40%)
 */
export async function addSkill(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    // Validate request body
    const validatedData = addSkillSchema.parse(req.body);

    // Check for duplicate skill
    const existingSkill = await prisma.studentSkill.findFirst({
      where: {
        student_id: studentId,
        skill_name: validatedData.skill_name,
      },
    });

    if (existingSkill) {
      return res.status(409).json(
        errorResponse(ErrorCodes.RESOURCE_ALREADY_EXISTS, 'Skill already exists')
      );
    }

    // Create skill
    const skill = await prisma.studentSkill.create({
      data: {
        student_id: studentId,
        ...validatedData,
      },
    });

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} added skill: ${skill.skill_name}. Completion: ${completion}%`);

    res.status(201).json(
      successResponse(
        { 
          skill,
          profile_completion: completion,
        },
        'Skill added successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error adding skill:', error);
    next(error);
  }
}

/**
 * DELETE /api/v1/student/skills/:id
 * Remove skill
 */
export async function removeSkill(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;
    const { id } = req.params;

    // Verify skill belongs to student
    const skill = await prisma.studentSkill.findFirst({
      where: {
        id,
        student_id: studentId,
      },
    });

    if (!skill) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Skill not found')
      );
    }

    // Delete skill
    await prisma.studentSkill.delete({
      where: { id },
    });

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} removed skill: ${skill.skill_name}. Completion: ${completion}%`);

    res.status(200).json(
      successResponse(
        { profile_completion: completion },
        'Skill removed successfully'
      )
    );
  } catch (error: any) {
    log.error('Error removing skill:', error);
    next(error);
  }
}

/**
 * POST /api/v1/student/projects
 * Add project
 */
export async function addProject(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    // Validate request body
    const validatedData = addProjectSchema.parse(req.body);

    // Create project
    const project = await prisma.studentProject.create({
      data: {
        student_id: studentId,
        title: validatedData.title,
        description: validatedData.description,
        technologies: validatedData.technologies,
        project_type: validatedData.project_type,
        start_date: validatedData.start_date ? new Date(validatedData.start_date) : null,
        end_date: validatedData.end_date ? new Date(validatedData.end_date) : null,
        is_ongoing: validatedData.is_ongoing,
        team_size: validatedData.team_size,
        role: validatedData.role,
        project_url: validatedData.project_url || null,
        github_url: validatedData.github_url || null,
        is_sponsored: validatedData.is_sponsored,
        sponsor_name: validatedData.sponsor_name,
        sponsor_amount: validatedData.sponsor_amount,
      },
    });

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} added project: ${project.title}. Completion: ${completion}%`);

    res.status(201).json(
      successResponse(
        { 
          project,
          profile_completion: completion,
        },
        'Project added successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error adding project:', error);
    next(error);
  }
}

/**
 * PUT /api/v1/student/projects/:id
 * Update project
 */
export async function updateProject(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;
    const { id } = req.params;

    // Validate request body
    const validatedData = updateProjectSchema.parse(req.body);

    // Verify project belongs to student
    const existingProject = await prisma.studentProject.findFirst({
      where: {
        id,
        student_id: studentId,
      },
    });

    if (!existingProject) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Project not found')
      );
    }

    // Update project
    const project = await prisma.studentProject.update({
      where: { id },
      data: {
        ...(validatedData.title && { title: validatedData.title }),
        ...(validatedData.description !== undefined && { description: validatedData.description }),
        ...(validatedData.technologies && { technologies: validatedData.technologies }),
        ...(validatedData.project_type && { project_type: validatedData.project_type }),
        ...(validatedData.start_date && { start_date: new Date(validatedData.start_date) }),
        ...(validatedData.end_date && { end_date: new Date(validatedData.end_date) }),
        ...(validatedData.is_ongoing !== undefined && { is_ongoing: validatedData.is_ongoing }),
        ...(validatedData.team_size && { team_size: validatedData.team_size }),
        ...(validatedData.role !== undefined && { role: validatedData.role }),
        ...(validatedData.project_url !== undefined && { project_url: validatedData.project_url || null }),
        ...(validatedData.github_url !== undefined && { github_url: validatedData.github_url || null }),
        ...(validatedData.is_sponsored !== undefined && { is_sponsored: validatedData.is_sponsored }),
        ...(validatedData.sponsor_name !== undefined && { sponsor_name: validatedData.sponsor_name }),
        ...(validatedData.sponsor_amount !== undefined && { sponsor_amount: validatedData.sponsor_amount }),
      },
    });

    log.info(`Student ${studentId} updated project: ${project.title}`);

    res.status(200).json(
      successResponse(project, 'Project updated successfully')
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error updating project:', error);
    next(error);
  }
}

/**
 * DELETE /api/v1/student/projects/:id
 * Delete project
 */
export async function deleteProject(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;
    const { id } = req.params;

    // Verify project belongs to student
    const project = await prisma.studentProject.findFirst({
      where: {
        id,
        student_id: studentId,
      },
    });

    if (!project) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Project not found')
      );
    }

    // Delete project
    await prisma.studentProject.delete({
      where: { id },
    });

    // Update profile completion
    const completion = await updateProfileCompletion(studentId);

    log.info(`Student ${studentId} deleted project: ${project.title}. Completion: ${completion}%`);

    res.status(200).json(
      successResponse(
        { profile_completion: completion },
        'Project deleted successfully'
      )
    );
  } catch (error: any) {
    log.error('Error deleting project:', error);
    next(error);
  }
}

// ============================================
// DOCUMENTS & RESUME (4 endpoints)
// ============================================

/**
 * POST /api/v1/student/documents
 * Upload document
 */
export async function uploadDocument(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    if (!req.file) {
      return res.status(400).json(
        errorResponse(ErrorCodes.VALIDATION_ERROR, 'No file uploaded')
      );
    }

    // Validate document type
    const { type } = uploadDocumentSchema.parse(req.body);

    // Create document record
    const document = await prisma.document.create({
      data: {
        student_id: studentId,
        type,
        file_data: req.file.buffer,
        file_name: req.file.originalname,
        file_size: req.file.size,
        mime_type: req.file.mimetype,
      },
    });

    log.info(`Student ${studentId} uploaded document: ${type}`);

    res.status(201).json(
      successResponse(
        {
          id: document.id,
          type: document.type,
          file_name: document.file_name,
          file_size: document.file_size,
          mime_type: document.mime_type,
          uploaded_at: document.uploaded_at,
        },
        'Document uploaded successfully'
      )
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json(
        errorResponse(
          ErrorCodes.VALIDATION_ERROR,
          'Validation failed',
          error.errors.map((e) => ({ field: e.path.join('.'), message: e.message }))
        )
      );
    }
    log.error('Error uploading document:', error);
    next(error);
  }
}

/**
 * GET /api/v1/student/documents/:id
 * Download document
 */
export async function downloadDocument(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;
    const { id } = req.params;

    // Verify document belongs to student
    const document = await prisma.document.findFirst({
      where: {
        id,
        student_id: studentId,
      },
    });

    if (!document) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Document not found')
      );
    }

    // Set headers and send file
    res.setHeader('Content-Type', document.mime_type);
    res.setHeader('Content-Disposition', `attachment; filename="${document.file_name}"`);
    res.setHeader('Content-Length', document.file_size);

    res.send(document.file_data);
  } catch (error: any) {
    log.error('Error downloading document:', error);
    next(error);
  }
}

/**
 * POST /api/v1/student/resume/upload
 * Upload resume
 */
export async function uploadResume(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    if (!req.file) {
      return res.status(400).json(
        errorResponse(ErrorCodes.VALIDATION_ERROR, 'No file uploaded')
      );
    }

    // Validate file type (PDF only)
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json(
        errorResponse(ErrorCodes.VALIDATION_ERROR, 'Only PDF files are allowed for resumes')
      );
    }

    // Create resume record
    const resume = await prisma.resume.create({
      data: {
        student_id: studentId,
        resume_type: 'UPLOADED',
        file_data: req.file.buffer,
        file_name: req.file.originalname,
        file_size: req.file.size,
        uploaded_at: new Date(),
        is_default: false,
      },
    });

    log.info(`Student ${studentId} uploaded resume: ${resume.file_name}`);

    res.status(201).json(
      successResponse(
        {
          id: resume.id,
          resume_type: resume.resume_type,
          file_name: resume.file_name,
          file_size: resume.file_size,
          is_default: resume.is_default,
          uploaded_at: resume.uploaded_at,
        },
        'Resume uploaded successfully'
      )
    );
  } catch (error: any) {
    log.error('Error uploading resume:', error);
    next(error);
  }
}

/**
 * GET /api/v1/student/resume/:id
 * Download resume
 */
export async function downloadResume(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;
    const { id } = req.params;

    // Verify resume belongs to student
    const resume = await prisma.resume.findFirst({
      where: {
        id,
        student_id: studentId,
      },
    });

    if (!resume) {
      return res.status(404).json(
        errorResponse(ErrorCodes.RESOURCE_NOT_FOUND, 'Resume not found')
      );
    }

    // Set headers and send file
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.file_name}"`);
    res.setHeader('Content-Length', resume.file_size);

    res.send(resume.file_data);
  } catch (error: any) {
    log.error('Error downloading resume:', error);
    next(error);
  }
}

// ============================================
// VERIFICATION (1 endpoint)
// ============================================

/**
 * POST /api/v1/student/verification/request
 * Submit for verification (60% required)
 */
export async function requestVerification(req: Request, res: Response, next: NextFunction) {
  try {
    const studentId = req.user!.id;

    // Check if student can request verification
    const canRequest = await canRequestVerification(studentId);

    if (!canRequest) {
      const completionData = await calculateProfileCompletion(studentId);
      return res.status(400).json(
        errorResponse(
          ErrorCodes.BUSINESS_PROFILE_INCOMPLETE,
          `Profile completion must be at least 60%. Current: ${completionData.completion}%`,
          [{ field: 'profile_completion', message: `Missing fields: ${completionData.missingFields.join(', ')}` }]
        )
      );
    }

    // Check if already verified
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (student?.is_verified) {
      return res.status(400).json(
        errorResponse(ErrorCodes.BUSINESS_PROFILE_NOT_VERIFIED, 'Profile is already verified')
      );
    }

    // Check for pending verification request
    const pendingRequest = await prisma.verificationRequest.findFirst({
      where: {
        student_id: studentId,
        status: 'PENDING',
      },
    });

    if (pendingRequest) {
      return res.status(409).json(
        errorResponse(ErrorCodes.RESOURCE_ALREADY_EXISTS, 'Verification request already pending')
      );
    }

    // Get profile snapshot
    const profileSnapshot = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        department: true,
        education: true,
        skills: true,
        projects: true,
      },
    });

    // Create verification request
    const verificationRequest = await prisma.verificationRequest.create({
      data: {
        student_id: studentId,
        status: 'PENDING',
        profile_snapshot: profileSnapshot as any,
      },
    });

    log.info(`Student ${studentId} submitted verification request`);

    res.status(201).json(
      successResponse(
        {
          id: verificationRequest.id,
          status: verificationRequest.status,
          created_at: verificationRequest.created_at,
        },
        'Verification request submitted successfully'
      )
    );
  } catch (error: any) {
    log.error('Error requesting verification:', error);
    next(error);
  }
}
