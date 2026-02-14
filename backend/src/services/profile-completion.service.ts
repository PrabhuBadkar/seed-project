/**
 * Profile Completion Service
 * 
 * Calculates student profile completion percentage based on stages:
 * - Base: 20% (registration)
 * - Stage 1: +30% (9 personal fields complete)
 * - Stage 2: +30% (5 academic fields complete)
 * - Stage 3: +40% (min 3 skills + 1 project)
 * Total: 100%
 */

import { PrismaClient, Student, StudentEducation, StudentSkill, StudentProject } from '@prisma/client';
import { PROFILE_COMPLETION } from 'placement-system-shared';

const prisma = new PrismaClient();

export interface ProfileCompletionResult {
  completion: number;
  stages: {
    registration: boolean; // 20%
    personalDetails: boolean; // 30%
    academicDetails: boolean; // 30%
    skillsAndProjects: boolean; // 40%
  };
  missingFields: string[];
}

/**
 * Calculate profile completion percentage
 */
export async function calculateProfileCompletion(studentId: string): Promise<ProfileCompletionResult> {
  // Fetch student with related data
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      education: true,
      skills: true,
      projects: true,
    },
  });

  if (!student) {
    throw new Error('Student not found');
  }

  let completion = 0;
  const missingFields: string[] = [];
  const stages = {
    registration: true, // Always true if student exists
    personalDetails: false,
    academicDetails: false,
    skillsAndProjects: false,
  };

  // Base: 20% (registration)
  completion += PROFILE_COMPLETION.REGISTRATION;

  // Stage 1: Personal Details (30%)
  // Required fields: first_name, last_name, father_name, mother_name, date_of_birth, gender, category, pwd, address
  const personalFields = [
    { field: 'first_name', value: student.first_name },
    { field: 'last_name', value: student.last_name },
    { field: 'father_name', value: student.father_name },
    { field: 'mother_name', value: student.mother_name },
    { field: 'date_of_birth', value: student.date_of_birth },
    { field: 'gender', value: student.gender },
    { field: 'category', value: student.category },
    { field: 'pwd', value: student.pwd !== null },
    { field: 'address', value: student.address },
  ];

  const personalComplete = personalFields.every(({ field, value }) => {
    const isComplete = value !== null && value !== undefined && value !== '';
    if (!isComplete) {
      missingFields.push(field);
    }
    return isComplete;
  });

  if (personalComplete) {
    completion += PROFILE_COMPLETION.PERSONAL_DETAILS;
    stages.personalDetails = true;
  }

  // Stage 2: Academic Details (30%)
  // Required fields: degree, year_of_admission, expected_year_of_passing, current_year, current_cgpa
  const academicFields = [
    { field: 'degree', value: student.degree },
    { field: 'year_of_admission', value: student.year_of_admission },
    { field: 'expected_year_of_passing', value: student.expected_year_of_passing },
    { field: 'current_year', value: student.current_year },
    { field: 'current_cgpa', value: student.education?.current_cgpa },
  ];

  const academicComplete = academicFields.every(({ field, value }) => {
    const isComplete = value !== null && value !== undefined && value !== '';
    if (!isComplete) {
      missingFields.push(field);
    }
    return isComplete;
  });

  if (academicComplete) {
    completion += PROFILE_COMPLETION.ACADEMIC_DETAILS;
    stages.academicDetails = true;
  }

  // Stage 3: Skills and Projects (40%)
  // Required: min 3 skills + 1 project
  const hasMinSkills = student.skills.length >= PROFILE_COMPLETION.MIN_SKILLS;
  const hasMinProjects = student.projects.length >= PROFILE_COMPLETION.MIN_PROJECTS;

  if (!hasMinSkills) {
    missingFields.push(`At least ${PROFILE_COMPLETION.MIN_SKILLS} skills required`);
  }
  if (!hasMinProjects) {
    missingFields.push(`At least ${PROFILE_COMPLETION.MIN_PROJECTS} project required`);
  }

  if (hasMinSkills && hasMinProjects) {
    completion += PROFILE_COMPLETION.SKILLS_AND_PROJECTS;
    stages.skillsAndProjects = true;
  }

  return {
    completion,
    stages,
    missingFields,
  };
}

/**
 * Update student profile completion in database
 */
export async function updateProfileCompletion(studentId: string): Promise<number> {
  const result = await calculateProfileCompletion(studentId);
  
  await prisma.student.update({
    where: { id: studentId },
    data: { profile_completion: result.completion },
  });

  return result.completion;
}

/**
 * Check if student can request verification (60% threshold)
 */
export async function canRequestVerification(studentId: string): Promise<boolean> {
  const result = await calculateProfileCompletion(studentId);
  return result.completion >= PROFILE_COMPLETION.VERIFICATION_THRESHOLD;
}
