/**
 * Recruiter Service
 * 
 * Business logic for recruiter operations
 */

import { PrismaClient, Recruiter } from '@prisma/client';
import { encrypt, decrypt } from './encryption.service';
import log from '../config/logger';

const prisma = new PrismaClient();

/**
 * Validates if recruiter profile is complete
 * 
 * @param recruiter - Recruiter object to validate
 * @returns Array of missing field names
 */
export function validateProfileCompletion(recruiter: Recruiter): string[] {
  const missingFields: string[] = [];
  
  // Company details
  if (!recruiter.company_website) missingFields.push('company_website');
  if (!recruiter.industry) missingFields.push('industry');
  if (!recruiter.company_size) missingFields.push('company_size');
  if (!recruiter.headquarters_city) missingFields.push('headquarters_city');
  if (!recruiter.headquarters_state) missingFields.push('headquarters_state');
  if (!recruiter.headquarters_country) missingFields.push('headquarters_country');
  
  // Legal details
  if (!recruiter.gst_number) missingFields.push('gst_number');
  if (!recruiter.pan_number) missingFields.push('pan_number');
  if (!recruiter.registration_cert_url) missingFields.push('registration_cert_url');
  
  // POC details
  if (!recruiter.poc_name) missingFields.push('poc_name');
  if (!recruiter.poc_designation) missingFields.push('poc_designation');
  if (!recruiter.poc_mobile) missingFields.push('poc_mobile');
  
  // Documents
  if (!recruiter.authorization_letter_url) missingFields.push('authorization_letter_url');
  
  return missingFields;
}

/**
 * Checks if a recruiter is approved
 * 
 * @param recruiterId - Recruiter ID to check
 * @returns True if recruiter is approved
 * @throws Error if recruiter not found
 */
export async function isRecruiterApproved(recruiterId: string): Promise<boolean> {
  const recruiter = await prisma.recruiter.findUnique({
    where: { id: recruiterId },
    select: { status: true }
  });
  
  if (!recruiter) {
    throw new Error('Recruiter not found');
  }
  
  return recruiter.status === 'APPROVED';
}

/**
 * Encrypts sensitive recruiter data
 * 
 * @param data - Data object containing sensitive fields
 * @returns Data object with encrypted fields
 */
export function encryptSensitiveData(data: {
  gst_number?: string | null;
  cin_number?: string | null;
  pan_number?: string | null;
}): typeof data {
  const result = { ...data };
  
  if (result.gst_number) {
    result.gst_number = encrypt(result.gst_number);
  }
  
  if (result.cin_number) {
    result.cin_number = encrypt(result.cin_number);
  }
  
  if (result.pan_number) {
    result.pan_number = encrypt(result.pan_number);
  }
  
  return result;
}

/**
 * Decrypts sensitive recruiter data
 * 
 * @param data - Data object containing encrypted fields
 * @returns Data object with decrypted fields
 */
export function decryptSensitiveData(data: {
  gst_number?: string | null;
  cin_number?: string | null;
  pan_number?: string | null;
}): typeof data {
  const result = { ...data };
  
  try {
    if (result.gst_number) {
      result.gst_number = decrypt(result.gst_number);
    }
    
    if (result.cin_number) {
      result.cin_number = decrypt(result.cin_number);
    }
    
    if (result.pan_number) {
      result.pan_number = decrypt(result.pan_number);
    }
  } catch (error) {
    log.error('Failed to decrypt sensitive data', { error });
    // Return encrypted data if decryption fails
  }
  
  return result;
}

/**
 * Checks if email is already registered
 * 
 * @param email - Email to check
 * @param excludeId - Recruiter ID to exclude from check (for updates)
 * @returns True if email exists
 */
export async function isEmailTaken(
  email: string,
  excludeId?: string
): Promise<boolean> {
  const existing = await prisma.recruiter.findFirst({
    where: {
      email: email.toLowerCase(),
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  
  return !!existing;
}

/**
 * Checks if company name is already registered
 * 
 * @param companyName - Company name to check
 * @param excludeId - Recruiter ID to exclude from check (for updates)
 * @returns True if company name exists
 */
export async function isCompanyNameTaken(
  companyName: string,
  excludeId?: string
): Promise<boolean> {
  const existing = await prisma.recruiter.findFirst({
    where: {
      company_name: companyName,
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  
  return !!existing;
}

/**
 * Checks if GST number is already registered
 * 
 * @param gstNumber - GST number to check (will be encrypted for comparison)
 * @param excludeId - Recruiter ID to exclude from check (for updates)
 * @returns True if GST number exists
 */
export async function isGstNumberTaken(
  gstNumber: string,
  excludeId?: string
): Promise<boolean> {
  const encryptedGst = encrypt(gstNumber);
  
  const existing = await prisma.recruiter.findFirst({
    where: {
      gst_number: encryptedGst,
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  
  return !!existing;
}

/**
 * Checks if CIN number is already registered
 * 
 * @param cinNumber - CIN number to check (will be encrypted for comparison)
 * @param excludeId - Recruiter ID to exclude from check (for updates)
 * @returns True if CIN number exists
 */
export async function isCinNumberTaken(
  cinNumber: string,
  excludeId?: string
): Promise<boolean> {
  const encryptedCin = encrypt(cinNumber);
  
  const existing = await prisma.recruiter.findFirst({
    where: {
      cin_number: encryptedCin,
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  
  return !!existing;
}

/**
 * Checks if PAN number is already registered
 * 
 * @param panNumber - PAN number to check (will be encrypted for comparison)
 * @param excludeId - Recruiter ID to exclude from check (for updates)
 * @returns True if PAN number exists
 */
export async function isPanNumberTaken(
  panNumber: string,
  excludeId?: string
): Promise<boolean> {
  const encryptedPan = encrypt(panNumber);
  
  const existing = await prisma.recruiter.findFirst({
    where: {
      pan_number: encryptedPan,
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  
  return !!existing;
}

/**
 * Checks if POC mobile is already registered
 * 
 * @param mobile - Mobile number to check
 * @param excludeId - Recruiter ID to exclude from check (for updates)
 * @returns True if mobile exists
 */
export async function isPocMobileTaken(
  mobile: string,
  excludeId?: string
): Promise<boolean> {
  const existing = await prisma.recruiter.findFirst({
    where: {
      poc_mobile: mobile,
      ...(excludeId && { id: { not: excludeId } })
    }
  });
  
  return !!existing;
}

/**
 * Gets recruiter profile without sensitive data
 * 
 * @param recruiterId - Recruiter ID
 * @returns Recruiter profile without GST, CIN, PAN
 */
export async function getRecruiterProfile(recruiterId: string) {
  const recruiter = await prisma.recruiter.findUnique({
    where: { id: recruiterId },
    select: {
      id: true,
      email: true,
      company_name: true,
      company_website: true,
      industry: true,
      company_size: true,
      headquarters_city: true,
      headquarters_state: true,
      headquarters_country: true,
      year_established: true,
      poc_name: true,
      poc_designation: true,
      poc_department: true,
      poc_mobile: true,
      poc_linkedin: true,
      authorization_letter_url: true,
      company_logo_url: true,
      status: true,
      rejection_reason: true,
      approved_at: true,
      created_at: true,
      updated_at: true
    }
  });
  
  return recruiter;
}
