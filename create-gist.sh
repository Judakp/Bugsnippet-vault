#!/bin/bash

# Create a private GitHub Gist from a snippet
# Usage: ./create-gist.sh "Snippet Title" "path/to/content.txt"
#   or: ./create-gist.sh "Snippet Title" < content.txt
#   or: echo "content" | ./create-gist.sh "Snippet Title"

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print error and exit
error() {
  echo -e "${RED}❌ Error: $1${NC}" >&2
  exit 1
}

# Function to print success
success() {
  echo -e "${GREEN}✅ $1${NC}"
}

# Function to print info
info() {
  echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Check if gh CLI is installed
if ! command -v gh &> /dev/null; then
  error "GitHub CLI (gh) is not installed. Visit: https://cli.github.com/"
fi

# Check if user is authenticated
if ! gh auth status &> /dev/null; then
  error "Not authenticated with GitHub. Run: gh auth login"
fi

# Parse arguments
TITLE="${1:-}"
CONTENT_FILE="${2:-}"

# If no title provided, show usage
if [[ -z "$TITLE" ]]; then
  echo "Usage: $0 <title> [content-file]"
  echo ""
  echo "Examples:"
  echo "  $0 'My Snippet' file.js"
  echo "  $0 'My Snippet' < file.js"
  echo "  cat file.js | $0 'My Snippet'"
  exit 1
fi

# Determine content source
if [[ -n "$CONTENT_FILE" ]]; then
  # Read from file
  if [[ ! -f "$CONTENT_FILE" ]]; then
    error "File not found: $CONTENT_FILE"
  fi
  CONTENT=$(cat "$CONTENT_FILE")
  FILENAME=$(basename "$CONTENT_FILE")
elif [[ -t 0 ]]; then
  # No stdin, require file argument
  error "No content provided. Pipe content or specify a file."
else
  # Read from stdin
  CONTENT=$(cat)
  FILENAME="snippet.txt"
fi

# Validate content
if [[ -z "$CONTENT" ]]; then
  error "Content is empty"
fi

info "Creating private gist: '$TITLE'"

# Create temporary file for gist
TEMP_DIR=$(mktemp -d)
GIST_FILE="$TEMP_DIR/$FILENAME"
echo "$CONTENT" > "$GIST_FILE"

# Create private gist
if GIST_URL=$(gh gist create --private "$GIST_FILE" 2>&1); then
  success "Gist created successfully!"
  echo ""
  echo "URL: $GIST_URL"
  
  # Extract gist ID from URL
  GIST_ID=$(echo "$GIST_URL" | grep -oE '[a-f0-9]{32}' | head -1)
  
  if [[ -n "$GIST_ID" ]]; then
    info "Gist ID: $GIST_ID"
  fi
  
  # Cleanup
  rm -rf "$TEMP_DIR"
  
  # Return gist URL for piping/scripting
  echo "$GIST_URL"
else
  error "Failed to create gist"
fi
