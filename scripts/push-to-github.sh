#!/usr/bin/env bash
set -euo pipefail

# Push Nepal Pharma Times project to GitHub
# Usage:
#   ./scripts/push-to-github.sh "Your commit message" [github_repo_url]

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMMIT_MSG="${1:-Deploy update: $(date '+%Y-%m-%d %H:%M:%S')}"
REPO_URL="${2:-}"
BRANCH="main"

echo "=== Nepal Pharma Times: Push to GitHub ==="

if [ ! -f ".gitignore" ]; then
  echo "Error: .gitignore is missing in project root. Aborting to protect secrets."
  exit 1
fi

if [ ! -d ".git" ]; then
  echo "Initializing new Git repository on branch '$BRANCH'..."
  git init -b "$BRANCH"
fi

# Ensure current branch is main
CURRENT_BRANCH="$(git symbolic-ref --short HEAD 2>/dev/null || echo "$BRANCH")"
if [ "$CURRENT_BRANCH" != "$BRANCH" ]; then
  git branch -M "$BRANCH"
fi

# Configure origin remote if missing or passed explicitly
if [ -n "$REPO_URL" ]; then
  if git remote get-url origin >/dev/null 2>&1; then
    git remote set-url origin "$REPO_URL"
  else
    git remote add origin "$REPO_URL"
  fi
elif ! git remote get-url origin >/dev/null 2>&1; then
  read -r -p "Enter your GitHub repository URL (e.g. https://github.com/username/nepal-pharma-times.git): " INPUT_URL
  if [ -z "$INPUT_URL" ]; then
    echo "Error: GitHub repository URL is required."
    exit 1
  fi
  git remote add origin "$INPUT_URL"
fi

echo "Staging project files (server/.env and node_modules are ignored)..."
git add .

# Double-check that server/.env is never staged
if git diff --cached --name-only | grep -qE '^server/\.env$'; then
  echo "Error: server/.env is staged! Unstaging it for security."
  git reset HEAD server/.env
fi

if git diff --cached --quiet; then
  echo "No new changes to commit."
else
  git commit -m "$COMMIT_MSG"
fi

echo "Pushing branch '$BRANCH' to origin..."
git push -u origin "$BRANCH"

echo ""
echo "Successfully pushed to GitHub!"
echo "Next on Nest Nepal cPanel Terminal: run ./scripts/deploy-nestnepal.sh"
