/**
 * Encryption Service
 * 
 * Provides encryption and decryption utilities for sensitive data
 * such as GST numbers, CIN numbers, and PAN numbers.
 * 
 * Uses AES-256-CBC encryption algorithm.
 */

import crypto from 'crypto';
import log from '../config/logger';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const ALGORITHM = 'aes-256-cbc';

/**
 * Validates that encryption key is configured
 */
function validateEncryptionKey(): void {
  if (!ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY environment variable is not set');
  }
  
  if (ENCRYPTION_KEY.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be exactly 32 characters long');
  }
}

/**
 * Encrypts a text string using AES-256-CBC
 * 
 * @param text - Plain text to encrypt
 * @returns Encrypted text in format: iv:encryptedData
 * @throws Error if encryption fails
 */
export function encrypt(text: string): string {
  try {
    validateEncryptionKey();
    
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      ALGORITHM,
      Buffer.from(ENCRYPTION_KEY!),
      iv
    );
    
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  } catch (error) {
    log.error('Encryption failed', { error: error instanceof Error ? error.message : error });
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypts an encrypted text string
 * 
 * @param text - Encrypted text in format: iv:encryptedData
 * @returns Decrypted plain text
 * @throws Error if decryption fails
 */
export function decrypt(text: string): string {
  try {
    validateEncryptionKey();
    
    const parts = text.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted data format');
    }
    
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = Buffer.from(parts[1], 'hex');
    
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      Buffer.from(ENCRYPTION_KEY!),
      iv
    );
    
    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    
    return decrypted.toString();
  } catch (error) {
    log.error('Decryption failed', { error: error instanceof Error ? error.message : error });
    throw new Error('Failed to decrypt data');
  }
}

/**
 * Encrypts multiple fields in an object
 * 
 * @param data - Object containing fields to encrypt
 * @param fields - Array of field names to encrypt
 * @returns Object with encrypted fields
 */
export function encryptFields<T extends Record<string, any>>(
  data: T,
  fields: (keyof T)[]
): T {
  const result = { ...data };
  
  for (const field of fields) {
    if (result[field] && typeof result[field] === 'string') {
      result[field] = encrypt(result[field] as string) as any;
    }
  }
  
  return result;
}

/**
 * Decrypts multiple fields in an object
 * 
 * @param data - Object containing encrypted fields
 * @param fields - Array of field names to decrypt
 * @returns Object with decrypted fields
 */
export function decryptFields<T extends Record<string, any>>(
  data: T,
  fields: (keyof T)[]
): T {
  const result = { ...data };
  
  for (const field of fields) {
    if (result[field] && typeof result[field] === 'string') {
      try {
        result[field] = decrypt(result[field] as string) as any;
      } catch (error) {
        log.warn(`Failed to decrypt field: ${String(field)}`);
        // Keep encrypted value if decryption fails
      }
    }
  }
  
  return result;
}
