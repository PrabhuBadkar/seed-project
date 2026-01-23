#!/bin/bash

# ============================================
# Pre-Commit Security Check
# ============================================
# This script checks for security issues before committing
# ============================================

set -e

echo "🔒 Running pre-commit security checks..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0

# Check 1: No .env files
echo "📋 Checking for .env files..."
if git diff --cached --name-only | grep -E '\.env$|\.env\.|\.credentials'; then
    echo -e "${RED}❌ ERROR: Attempting to commit environment files!${NC}"
    echo "   Remove these files from staging:"
    git diff --cached --name-only | grep -E '\.env$|\.env\.|\.credentials'
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ No environment files in commit${NC}"
fi
echo ""

# Check 2: No hardcoded credentials
echo "📋 Checking for hardcoded credentials..."
PATTERNS=(
    "postgresql://[^@]+:[^@]+@"
    "npg_[A-Za-z0-9]+"
    "neondb_owner"
    "password.*=.*['\"][^'\"]{8,}"
    "secret.*=.*['\"][^'\"]{16,}"
    "api[_-]?key.*=.*['\"][^'\"]{16,}"
)

for pattern in "${PATTERNS[@]}"; do
    if git diff --cached | grep -iE "$pattern" | grep -v "example" | grep -v "your-" | grep -v "CHANGE-THIS"; then
        echo -e "${RED}❌ ERROR: Potential hardcoded credentials found!${NC}"
        echo "   Pattern: $pattern"
        ERRORS=$((ERRORS + 1))
    fi
done

if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ No hardcoded credentials found${NC}"
fi
echo ""

# Check 3: No database URLs
echo "📋 Checking for database URLs..."
if git diff --cached | grep -E "postgresql://.*@.*\.neon\.tech" | grep -v "example" | grep -v "xxx"; then
    echo -e "${RED}❌ ERROR: NeonDB connection string found!${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ No database URLs found${NC}"
fi
echo ""

# Check 4: Verify .gitignore exists
echo "📋 Checking .gitignore..."
if [ ! -f "backend/.gitignore" ]; then
    echo -e "${RED}❌ ERROR: backend/.gitignore not found!${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ .gitignore exists${NC}"
fi
echo ""

# Check 5: No test database files
echo "📋 Checking for test database files..."
if git diff --cached --name-only | grep -E "test.*db\.js|test.*connection"; then
    echo -e "${YELLOW}⚠️  WARNING: Test database files found${NC}"
    echo "   Review these files for hardcoded credentials"
fi
echo ""

# Summary
echo "================================"
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ All security checks passed!${NC}"
    echo "================================"
    exit 0
else
    echo -e "${RED}❌ Security checks failed: $ERRORS error(s)${NC}"
    echo "================================"
    echo ""
    echo "To fix:"
    echo "1. Remove sensitive files: git reset HEAD <file>"
    echo "2. Remove hardcoded credentials from code"
    echo "3. Use environment variables instead"
    echo "4. Run: git add <fixed-files>"
    echo ""
    exit 1
fi
