#!/usr/bin/env node

/**
 * Load Environment Variables Script (secure)
 *
 * Loads variables from backend/.env and sensitive values from backend/.credentials,
 * merges them (credentials take precedence), resolves ${VAR} references (supports
 * ${VAR:-default}), builds DATABASE_URL, and exports everything to process.env.
 *
 * This script intentionally does NOT write a combined .env file to disk to avoid
 * persisting secrets.
 */

const fs = require('fs');
const path = require('path');

// Paths
const credentialsPath = path.join(__dirname, '..', '.credentials');
const envPath = path.join(__dirname, '..', '.env');

/**
 * Parse .env file format into key/value pairs.
 */
function parseEnvFile(filePath, { required = false } = {}) {
  if (!fs.existsSync(filePath)) {
    const msg = `File not found: ${filePath}`;
    if (required) {
      throw new Error(msg);
    }
    return {};
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const env = {};

  content.split('\n').forEach((line) => {
    const trimmed = line.trim();

    // Skip comments and empty lines
    if (!trimmed || trimmed.startsWith('#')) {
      return;
    }

    // Parse KEY=VALUE
    const match = trimmed.match(/^([^=]+)=(.*)$/);
    if (!match) {
      return;
    }

    const key = match[1].trim();
    let value = match[2].trim();

    // Remove surrounding quotes if present
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  });

  return env;
}

/**
 * Resolve variable references like ${VAR_NAME} and ${VAR_NAME:-default}.
 */
function resolveVariables(env) {
  const resolved = { ...env };
  const maxIterations = 10;

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    let hadAny = false;

    for (const [key, value] of Object.entries(resolved)) {
      if (typeof value !== 'string' || !value.includes('${')) continue;

      const newValue = value.replace(/\$\{([^}]+)\}/g, (match, varName) => {
        const [name, defaultValue] = varName.split(':-');
        const v = resolved[name] ?? process.env[name] ?? defaultValue ?? '';
        return v;
      });

      if (newValue !== value) {
        resolved[key] = newValue;
        hadAny = true;
      }
    }

    if (!hadAny) break;
  }

  return resolved;
}

/**
 * Build DATABASE_URL from components.
 */
function buildDatabaseUrl(env) {
  const user = env.NEONDB_USER || env.DB_USER;
  const password = env.NEONDB_PASSWORD || env.DB_PASSWORD;
  const host = env.NEONDB_HOST || env.DB_HOST;
  const database = env.NEONDB_DATABASE || env.DB_NAME;
  const port = env.NEONDB_PORT || env.DB_PORT || '5432';
  const sslMode = env.DB_SSL_MODE || 'require';

  if (!user || !password || !host || !database) {
    return null;
  }

  return `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=${sslMode}`;
}

/**
 * Main function
 */
function loadEnvironment() {
  console.log('🔧 Loading environment variables...');

  // Load .env
  const envVars = parseEnvFile(envPath);

  // Load .credentials (optional but strongly recommended)
  let credentials = {};
  try {
    credentials = parseEnvFile(credentialsPath, { required: false });
  } catch {
    // parseEnvFile won't throw with required:false
  }

  if (!fs.existsSync(credentialsPath)) {
    console.warn('⚠️  backend/.credentials not found.');
    console.warn('    Create it to provide DB/JWT/email secrets (it is gitignored).');
  }

  // Merge (credentials take precedence)
  const merged = { ...envVars, ...credentials };

  // Resolve ${VAR} references
  const resolved = resolveVariables(merged);

  // Ensure DATABASE_URL is set for Prisma
  const databaseUrl = resolved.DATABASE_URL || buildDatabaseUrl(resolved);
  if (!databaseUrl) {
    console.error('❌ Failed to determine DATABASE_URL.');
    console.error('   Set these in backend/.credentials (recommended):');
    console.error('     NEONDB_USER, NEONDB_PASSWORD, NEONDB_HOST, NEONDB_DATABASE (and optional NEONDB_PORT)');
    console.error('   Or set DATABASE_URL directly.');
    process.exit(1);
  }

  resolved.DATABASE_URL = databaseUrl;
  resolved.DIRECT_DATABASE_URL = resolved.DIRECT_DATABASE_URL || databaseUrl;

  // Export to process.env
  for (const [key, value] of Object.entries(resolved)) {
    process.env[key] = String(value);
  }

  console.log('✅ Environment variables loaded successfully');
  return resolved;
}

// Run if executed directly
if (require.main === module) {
  loadEnvironment();
}

module.exports = {
  loadEnvironment,
  parseEnvFile,
  resolveVariables,
  buildDatabaseUrl,
};
