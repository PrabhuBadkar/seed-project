#!/usr/bin/env node

/**
 * Secure Environment Loader
 * 
 * Loads credentials from .credentials file and merges with .env
 * This ensures sensitive credentials are stored separately
 */

const fs = require('fs');
const path = require('path');

// Load .credentials file
const credentialsPath = path.join(__dirname, '..', '.credentials');
const envPath = path.join(__dirname, '..', '.env');

if (!fs.existsSync(credentialsPath)) {
  console.error('❌ Error: .credentials file not found!');
  console.error('📝 Please create .credentials file with your sensitive credentials');
  process.exit(1);
}

// Parse credentials
const credentials = {};
const credentialsContent = fs.readFileSync(credentialsPath, 'utf8');
credentialsContent.split('\n').forEach(line => {
  line = line.trim();
  if (line && !line.startsWith('#')) {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      credentials[key.trim()] = valueParts.join('=').trim();
    }
  }
});

// Load .env file
let envContent = '';
if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
}

// Replace placeholders with actual credentials
let processedEnv = envContent;
Object.keys(credentials).forEach(key => {
  const placeholder = `\${${key}}`;
  processedEnv = processedEnv.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), credentials[key]);
});

// Write to .env.local (runtime file)
const envLocalPath = path.join(__dirname, '..', '.env.local');
fs.writeFileSync(envLocalPath, processedEnv);

// Also export DATABASE_URL and DIRECT_DATABASE_URL for Prisma
const dbUrl = credentials['NEONDB_USER'] && credentials['NEONDB_PASSWORD'] && credentials['NEONDB_HOST'] && credentials['NEONDB_DATABASE']
  ? `postgresql://${credentials['NEONDB_USER']}:${credentials['NEONDB_PASSWORD']}@${credentials['NEONDB_HOST']}:${credentials['NEONDB_PORT'] || '5432'}/${credentials['NEONDB_DATABASE']}?sslmode=require`
  : '';

const directDbUrl = dbUrl ? `${dbUrl}&connect_timeout=10` : '';

if (dbUrl) {
  process.env.DATABASE_URL = dbUrl;
  process.env.DIRECT_DATABASE_URL = directDbUrl;
  
  // Append to .env.local
  fs.appendFileSync(envLocalPath, `\nDATABASE_URL=${dbUrl}\nDIRECT_DATABASE_URL=${directDbUrl}\n`);
}

console.log('✅ Environment loaded successfully from .credentials');
console.log('📝 Runtime environment written to .env.local');
if (dbUrl) {
  console.log('🔗 Database URLs configured for Prisma');
}
