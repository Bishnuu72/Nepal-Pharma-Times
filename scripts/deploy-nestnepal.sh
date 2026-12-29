#!/usr/bin/env bash
set -euo pipefail

# Deploy Nepal Pharma Times on Nest Nepal cPanel Terminal
# Usage (inside your cloned project directory on Nest Nepal):
#   ./scripts/deploy-nestnepal.sh [branch]

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

BRANCH="${1:-main}"

echo "=== Nepal Pharma Times: Nest Nepal cPanel Deployment ==="
echo "Project Directory: $ROOT_DIR"
echo "Branch           : $BRANCH"

# 1. Pull latest code from GitHub
if [ -d ".git" ]; then
  echo ""
  echo "[1/5] Pulling latest code from GitHub ($BRANCH)..."
  git fetch origin "$BRANCH"
  git pull --ff-only origin "$BRANCH"
else
  echo ""
  echo "[1/5] Skipping git pull (.git not found; assuming manual upload)."
fi

# 2. Verify server/.env exists
echo ""
echo "[2/5] Checking server/.env configuration..."
if [ ! -f "server/.env" ]; then
  cp server/.env.example server/.env
  echo "Created server/.env from server/.env.example."
  echo "ACTION REQUIRED: Edit server/.env with your Nest Nepal MySQL credentials, JWT_SECRET, and domain:"
  echo "  nano server/.env"
  echo "Then re-run: ./scripts/deploy-nestnepal.sh"
  exit 1
fi

# 3. Install backend production dependencies
echo ""
echo "[3/5] Installing backend dependencies..."
npm --prefix server install --omit=dev

# 4. Build frontend only if client/dist is missing or BUILD_CLIENT=true
echo ""
if [ "${BUILD_CLIENT:-false}" = "true" ] || [ ! -f "client/dist/index.html" ]; then
  echo "[4/5] Building frontend (client/dist)..."
  npm --prefix client install
  npm --prefix client run build
else
  echo "[4/5] Using pre-built frontend (client/dist/index.html already present)."
fi

# 5. Initialize / verify Nest Nepal MySQL database & seed tables
echo ""
echo "[5/5] Setting up MySQL database tables & seeding initial data..."
npm --prefix server run db:nestnepal

# Trigger Phusion Passenger / cPanel Node.js Selector restart
mkdir -p server/tmp tmp
touch server/tmp/restart.txt tmp/restart.txt

echo ""
echo "=== Deployment Complete! ==="
echo "1. In cPanel -> Setup Node.js App, make sure:"
echo "   - Application root         : $(basename "$ROOT_DIR")/server"
echo "   - Application startup file : src/server.js"
echo "   - Application URL          : nepalpharmatimes.com"
echo "2. If this is your first deploy, click 'Restart' in cPanel -> Setup Node.js App."
echo "3. Visit https://nepalpharmatimes.com and https://nepalpharmatimes.com/admin"
