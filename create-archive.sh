#!/bin/bash

# Archive Script for zeta-walker
# Creates a timestamped archive excluding files in .gitignore

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     zeta-walker Archive Creation Script             ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════╝${NC}"
echo ""

# Get project name and timestamp
PROJECT_NAME="zeta-walker"
TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
ARCHIVE_NAME="${PROJECT_NAME}-${TIMESTAMP}.tar.gz"
ARCHIVE_DIR="archives"

# Create archives directory if it doesn't exist
mkdir -p "$ARCHIVE_DIR"

echo -e "${YELLOW}📦 Creating archive: ${ARCHIVE_NAME}${NC}"
echo ""

# Check if .gitignore exists
if [ ! -f .gitignore ]; then
    echo -e "${YELLOW}⚠️  Warning: .gitignore not found. Proceeding without exclusions.${NC}"
    tar -czf "${ARCHIVE_DIR}/${ARCHIVE_NAME}" \
        --exclude="${ARCHIVE_DIR}" \
        --exclude=".git" \
        .
else
    echo -e "${GREEN}✓ Found .gitignore - using it for exclusions${NC}"

    # Create temporary exclude file from .gitignore
    EXCLUDE_FILE=$(mktemp)

    # Process .gitignore to tar exclude format
    # Skip comments and empty lines, add leading ./ for relative paths
    grep -v '^#' .gitignore | grep -v '^$' | sed 's|^|./|' > "$EXCLUDE_FILE"

    # Add archives directory to exclusions
    echo "./archives" >> "$EXCLUDE_FILE"
    echo "./.git" >> "$EXCLUDE_FILE"

    echo ""
    echo -e "${BLUE}Excluding files matching .gitignore patterns:${NC}"
    cat "$EXCLUDE_FILE" | sed 's|^\./|  - |'
    echo ""

    # Create archive excluding gitignored files
    tar -czf "${ARCHIVE_DIR}/${ARCHIVE_NAME}" \
        --exclude-from="$EXCLUDE_FILE" \
        .

    # Clean up temp file
    rm "$EXCLUDE_FILE"
fi

# Get archive size
ARCHIVE_SIZE=$(du -h "${ARCHIVE_DIR}/${ARCHIVE_NAME}" | cut -f1)

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              Archive Created Successfully            ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${BLUE}Location:${NC} ${ARCHIVE_DIR}/${ARCHIVE_NAME}"
echo -e "  ${BLUE}Size:${NC}     ${ARCHIVE_SIZE}"
echo ""

# List contents preview
echo -e "${BLUE}Archive contents (first 20 files):${NC}"
tar -tzf "${ARCHIVE_DIR}/${ARCHIVE_NAME}" | head -20
TOTAL_FILES=$(tar -tzf "${ARCHIVE_DIR}/${ARCHIVE_NAME}" | wc -l)
echo -e "  ... and $((TOTAL_FILES - 20)) more files"
echo ""

# Verification
echo -e "${BLUE}Verifying archive integrity...${NC}"
if tar -tzf "${ARCHIVE_DIR}/${ARCHIVE_NAME}" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Archive integrity verified${NC}"
else
    echo -e "${RED}✗ Archive verification failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Archive creation complete!${NC}"
echo ""
echo -e "${YELLOW}To extract:${NC}"
echo -e "  tar -xzf ${ARCHIVE_DIR}/${ARCHIVE_NAME}"
echo ""
echo -e "${YELLOW}To view contents:${NC}"
echo -e "  tar -tzf ${ARCHIVE_DIR}/${ARCHIVE_NAME}"
echo ""
