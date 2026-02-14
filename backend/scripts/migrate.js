#!/usr/bin/env node

/**
 * Prisma Migration Wrapper
 * 
 * Loads environment variables and runs Prisma migrate
 */

const { execSync } = require('child_process');
const { loadEnvironment } = require('./load-env');

// Load environment variables
const env = loadEnvironment();

// Get migration name from command line args
const args = process.argv.slice(2);
const migrationName = args[0] || 'init';

console.log(`🚀 Running Prisma migration: ${migrationName}`);
console.log('');

try {
  // Run Prisma migrate dev with loaded environment
  execSync(`npx prisma migrate dev --name ${migrationName}`, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
    cwd: __dirname + '/..'
  });

  console.log('');
  console.log('✅ Migration completed successfully!');
} catch (error) {
  console.error('');
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}
