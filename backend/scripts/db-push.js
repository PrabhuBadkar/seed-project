#!/usr/bin/env node

/**
 * Prisma DB Push Wrapper
 * 
 * Loads environment variables and pushes schema to database
 * This is non-interactive and suitable for development
 */

const { execSync } = require('child_process');
const { loadEnvironment } = require('./load-env');

// Load environment variables
const env = loadEnvironment();

console.log('🚀 Pushing Prisma schema to database...');
console.log('');

try {
  // Run Prisma db push with loaded environment
  execSync('npx prisma db push', {
    stdio: 'inherit',
    env: { ...process.env, ...env },
    cwd: __dirname + '/..'
  });

  console.log('');
  console.log('✅ Database schema pushed successfully!');
  console.log('');
  console.log('📝 Note: This used "db push" which is suitable for development.');
  console.log('   For production, use migrations with "prisma migrate deploy".');
} catch (error) {
  console.error('');
  console.error('❌ Database push failed:', error.message);
  process.exit(1);
}
