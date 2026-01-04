#!/bin/bash

# ============================================
# PRE-PUSH VERIFICATION SCRIPT
# ============================================
# This script verifies the project is safe to push to git
# Run this before every git push to ensure no sensitive data is committed

echo "🔍 Starting Pre-Push Verification..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# ============================================
# 1. CHECK FOR SENSITIVE FILES
# ============================================
echo "📋 Step 1: Checking for sensitive files..."

SENSITIVE_FILES=(
    ".env"
    ".env.local"
    ".env.development"
    ".env.staging"
    ".env.production"
    "backend/.env"
    "frontend/.env"
)

for file in "${SENSITIVE_FILES[@]}"; do
    if git ls-files --error-unmatch "$file" 2>/dev/null; then
        echo -e "${RED}❌ ERROR: Sensitive file '$file' is tracked by git!${NC}"
        ERRORS=$((ERRORS + 1))
    fi
done

if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ No sensitive files tracked${NC}"
fi
echo ""

# ============================================
# 2. CHECK FOR DATABASE CREDENTIALS
# ============================================
echo "📋 Step 2: Checking for database credentials..."

# Check for NeonDB password
if git grep -q "npg_N7pfdSUVT0iC" -- ':!*.md' ':!docs/*'; then
    echo -e "${RED}❌ ERROR: Database password found in tracked files!${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ No database credentials in tracked files${NC}"
fi
echo ""

# ============================================
# 3. CHECK FOR JWT SECRETS
# ============================================
echo "📋 Step 3: Checking for JWT secrets..."

if git grep -q "dev-jwt-secret\|dev-refresh-token-secret\|dev-session-secret" -- ':!*.md' ':!docs/*'; then
    echo -e "${RED}❌ ERROR: JWT secrets found in tracked files!${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ No JWT secrets in tracked files${NC}"
fi
echo ""

# ============================================
# 4. CHECK FOR TEST FILES
# ============================================
echo "📋 Step 4: Checking for test files..."

TEST_FILES=$(git ls-files | grep -E "test-.*\.js$|verify-.*\.js$|backend/tests/")

if [ -n "$TEST_FILES" ]; then
    echo -e "${YELLOW}⚠️  WARNING: Test files found in tracked files:${NC}"
    echo "$TEST_FILES"
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✅ No test files tracked${NC}"
fi
echo ""

# ============================================
# 5. VERIFY .gitignore IS WORKING
# ============================================
echo "📋 Step 5: Verifying .gitignore rules..."

SHOULD_BE_IGNORED=(
    "backend/.env"
    "backend/tests/"
    ".env.development"
    "node_modules/"
)

for item in "${SHOULD_BE_IGNORED[@]}"; do
    if ! git check-ignore -q "$item" 2>/dev/null; then
        echo -e "${RED}❌ ERROR: '$item' is not being ignored by git!${NC}"
        ERRORS=$((ERRORS + 1))
    fi
done

if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ .gitignore rules working correctly${NC}"
fi
echo ""

# ============================================
# 6. CHECK PRISMA SCHEMA
# ============================================
echo "📋 Step 6: Checking Prisma schema..."

if [ -f "backend/prisma/schema.prisma" ]; then
    if grep -q "postgresql://.*:.*@" backend/prisma/schema.prisma; then
        echo -e "${RED}❌ ERROR: Hardcoded database URL in schema.prisma!${NC}"
        ERRORS=$((ERRORS + 1))
    else
        echo -e "${GREEN}✅ Prisma schema uses environment variables${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  WARNING: Prisma schema not found${NC}"
    WARNINGS=$((WARNINGS + 1))
fi
echo ""

# ============================================
# 7. CHECK FOR LARGE FILES
# ============================================
echo "📋 Step 7: Checking for large files..."

LARGE_FILES=$(git ls-files | xargs -I {} sh -c 'if [ -f "{}" ]; then stat -f%z "{}" 2>/dev/null || stat -c%s "{}" 2>/dev/null; fi' | awk '$1 > 1048576 {print}')

if [ -n "$LARGE_FILES" ]; then
    echo -e "${YELLOW}⚠️  WARNING: Large files (>1MB) found:${NC}"
    git ls-files | while read file; do
        if [ -f "$file" ]; then
            size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
            if [ "$size" -gt 1048576 ]; then
                size_mb=$(echo "scale=2; $size / 1048576" | bc)
                echo "  - $file (${size_mb}MB)"
            fi
        fi
    done
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✅ No large files detected${NC}"
fi
echo ""

# ============================================
# 8. CHECK GIT STATUS
# ============================================
echo "📋 Step 8: Checking git status..."

if [ -n "$(git status --porcelain)" ]; then
    echo -e "${YELLOW}⚠️  WARNING: You have uncommitted changes:${NC}"
    git status --short
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✅ Working directory clean${NC}"
fi
echo ""

# ============================================
# 9. VERIFY PROJECT STRUCTURE
# ============================================
echo "📋 Step 9: Verifying project structure..."

REQUIRED_DIRS=(
    "backend/src"
    "backend/prisma"
    "frontend/src"
    "shared/src"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    if [ ! -d "$dir" ]; then
        echo -e "${RED}❌ ERROR: Required directory '$dir' not found!${NC}"
        ERRORS=$((ERRORS + 1))
    fi
done

if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ Project structure verified${NC}"
fi
echo ""

# ============================================
# SUMMARY
# ============================================
echo "============================================"
echo "📊 VERIFICATION SUMMARY"
echo "============================================"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✅ ALL CHECKS PASSED!${NC}"
    echo -e "${GREEN}✅ Safe to push to git${NC}"
    echo ""
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  $WARNINGS WARNING(S) FOUND${NC}"
    echo -e "${YELLOW}⚠️  Review warnings before pushing${NC}"
    echo ""
    exit 0
else
    echo -e "${RED}❌ $ERRORS ERROR(S) FOUND${NC}"
    echo -e "${RED}❌ DO NOT PUSH TO GIT!${NC}"
    echo -e "${RED}❌ Fix errors before pushing${NC}"
    echo ""
    exit 1
fi
