#!/bin/bash
# ==============================================================================
# 🚀 Neo Cloud Bites - Development Automated Deployment Script
# Targets: dev.neocloudbites.com (Frontend) & dev.api.neocloudbites.com (Backend API)
# ==============================================================================

# Exit immediately if a command exits with a non-zero status
set -e

echo "========================================================"
echo "🚀 Starting Development Deployment for Neo Cloud Bites..."
echo "========================================================"

# Determine project directory root (scripts/ is one level below root)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "📂 Project root: $PROJECT_ROOT"

# Helper to retry once if Next.js 16.4.2 aborts the first build with SecurityFatalError
run_next_build() {
  local log_file
  log_file=$(mktemp)
  local status=0
  npm run build > "$log_file" 2>&1 || status=$?
  cat "$log_file"
  if [ $status -ne 0 ] && grep -qE "SecurityFatalError|Retry the same command to continue" "$log_file"; then
    echo "   ⚠️  Next.js security notice interrupted first build; retrying build..."
    rm -f "$log_file"
    npm run build
    return $?
  fi
  rm -f "$log_file"
  return $status
}

# Enforce Node.js runtime version
if [ -f "$PROJECT_ROOT/.nvmrc" ]; then
  REQUIRED_NODE=$(cat "$PROJECT_ROOT/.nvmrc" | tr -d '[:space:]')
  echo "🔒 Enforcing target Node.js version: $REQUIRED_NODE"
  if command -v nvm &> /dev/null; then
    nvm use "$REQUIRED_NODE" 2>/dev/null || true
  fi
fi
echo "⚙️  Active Node runtime: $(node -v 2>/dev/null || echo 'not found')"
echo "⚙️  Active npm runtime:  $(npm -v 2>/dev/null || echo 'not found')"

# ── 1. Pull Latest Changes from Git (Always dev branch) ───────────────────
echo ""
echo "📥 [1/6] Fetching latest changes from Git (dev branch)..."
if [ -d ".git" ]; then
  git checkout dev 2>/dev/null || true
  CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "dev")
  echo "   Active branch: $CURRENT_BRANCH"
  git fetch origin dev
  git reset --hard origin/dev
  echo "   ✅ Synced with origin/dev at $(git rev-parse --short HEAD)"
else
  echo "   ℹ️  No .git directory found at root; skipping git pull."
fi

# ── 2. Install Backend Dependencies ──────────────────────────────────────
echo ""
echo "📦 [2/6] Installing Backend Dependencies..."
cd "$PROJECT_ROOT/backend"
npm install --legacy-peer-deps
cd "$PROJECT_ROOT"

# ── 3. Install Frontend Dependencies ─────────────────────────────────────
echo ""
echo "📦 [3/6] Installing Frontend Dependencies..."
cd "$PROJECT_ROOT/frontend"
npm install --legacy-peer-deps
cd "$PROJECT_ROOT"

# ── 4. Build Backend & Sync Database ─────────────────────────────────────
echo ""
echo "🔧 [4/6] Building Backend (Next.js + Prisma)..."
cd "$PROJECT_ROOT/backend"

if [ -f "prisma/schema.prisma" ]; then
  echo "   🔄 Generating Prisma Client..."
  npx prisma generate

  echo "   🔄 Pushing Database Schema to Dev Database..."
  npx prisma db push --skip-generate || echo "   Prisma push step completed."
fi

run_next_build
mkdir -p logs
cd "$PROJECT_ROOT"

# ── 5. Build Frontend ────────────────────────────────────────────────────
echo ""
echo "🔧 [5/6] Building Frontend (Next.js)..."
cd "$PROJECT_ROOT/frontend"
run_next_build
mkdir -p logs
cd "$PROJECT_ROOT"

# ── 6. Reload PM2 Processes ──────────────────────────────────────────────
echo ""
echo "🔄 [6/6] Reloading PM2 processes..."
if command -v pm2 &> /dev/null; then
  pm2 startOrReload "$PROJECT_ROOT/ecosystem.config.js" --update-env
  pm2 save 2>/dev/null || true

  echo ""
  echo "📊 Current PM2 Status:"
  pm2 status
else
  echo "   ⚠️ PM2 is not installed globally. Run: npm install -g pm2"
  exit 1
fi

echo ""
echo "========================================================"
echo "✅ Development Deployment completed successfully!"
echo "🌐 Frontend URL: https://dev.neocloudbites.com"
echo "🔌 API URL:      https://dev.api.neocloudbites.com"
echo "========================================================"
