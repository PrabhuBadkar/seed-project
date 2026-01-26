/**
 * Load Environment Variables Script
 * 
 * This script loads credentials from .credentials file and merges with .env
 * Used by npm scripts to ensure all environment variables are available
 */

const fs = require('fs');
const path = require('path');

// Paths
const credentialsPath = path.join(__dirname, '..', '.credentials');
const envPath = path.join(__dirname, '..', '.env');

/**
 * Parse .env file format
 */
function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️  File not found: ${filePath}`);
    return {};
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const env = {};

  content.split('\n').forEach(line => {
    // Skip comments and empty lines
    if (line.trim().startsWith('#') || !line.trim()) {
      return;
    }

    // Parse KEY=VALUE
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let value = match[2].trim();

      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      env[key] = value;
    }
  });

  return env;
}

/**
 * Resolve variable references like ${VAR_NAME}
 */
function resolveVariables(env) {
  const resolved = { ...env };
  const maxIterations = 10;
  let iteration = 0;

  while (iteration < maxIterations) {
    let hasUnresolved = false;

    for (const [key, value] of Object.entries(resolved)) {
      if (typeof value === 'string' && value.includes('${')) {
        const newValue = value.replace(/\$\{([^}]+)\}/g, (match, varName) => {
          // Extract default value if present (e.g., ${VAR:-default})
          const [name, defaultValue] = varName.split(':-');
          const resolvedValue = resolved[name] || process.env[name] || defaultValue || '';
          
          if (!resolvedValue) {
            hasUnresolved = true;
          }
          
          return resolvedValue;
        });

        resolved[key] = newValue;
      }
    }

    if (!hasUnresolved) {
      break;
    }

    iteration++;
  }

  return resolved;
}

/**
 * Build DATABASE_URL from components
 */
function buildDatabaseUrl(env) {
  const user = env.NEONDB_USER || env.DB_USER;
  const password = env.NEONDB_PASSWORD || env.DB_PASSWORD;
  const host = env.NEONDB_HOST || env.DB_HOST;
  const database = env.NEONDB_DATABASE || env.DB_NAME;
  const port = env.NEONDB_PORT || env.DB_PORT || '5432';
  const sslMode = env.DB_SSL_MODE || 'require';

  if (!user || !password || !host || !database) {
    console.error('❌ Missing required database credentials');
    console.error('Required: NEONDB_USER, NEONDB_PASSWORD, NEONDB_HOST, NEONDB_DATABASE');
    return null;
  }

  return `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=${sslMode}`;
}

/**
 * Main function
 */
function loadEnvironment() {
  console.log('🔧 Loading environment variables...');

  // Load credentials first
  const credentials = parseEnvFile(credentialsPath);
  console.log(`✅ Loaded ${Object.keys(credentials).length} credentials from .credentials`);

  // Load .env file
  const envVars = parseEnvFile(envPath);
  console.log(`✅ Loaded ${Object.keys(envVars).length} variables from .env`);

  // Merge (credentials take precedence)
  const merged = { ...envVars, ...credentials };

  // Resolve variable references
  const resolved = resolveVariables(merged);

  // Build DATABASE_URL
  const databaseUrl = buildDatabaseUrl(resolved);
  if (databaseUrl) {
    resolved.DATABASE_URL = databaseUrl;
    resolved.DIRECT_DATABASE_URL = databaseUrl;
    console.log('✅ Built DATABASE_URL');
  } else {
    console.error('❌ Failed to build DATABASE_URL');
    process.exit(1);
  }

  // Set environment variables
  Object.entries(resolved).forEach(([key, value]) => {
    process.env[key] = value;
  });

  console.log('✅ Environment variables loaded successfully');
  console.log('');

  return resolved;
}

// Run if executed directly
if (require.main === module) {
  loadEnvironment();
}

module.exports = { loadEnvironment, parseEnvFile, resolveVariables, buildDatabaseUrl };
