#!/usr/bin/env bash
# Prepares a clean production backend for the Electron installer.
# Run from anywhere:  ./prepare-release.sh [--skip-build]
#
# POSIX counterpart of prepare-release.ps1 — keep the two in step.
set -euo pipefail

SKIP_BUILD=0
[ "${1:-}" = "--skip-build" ] && SKIP_BUILD=1

root="$(cd "$(dirname "$0")" && pwd)"
backend="$root/backend"
staging="$root/launcher/backend-release"

cyan()  { printf '\033[36m%s\033[0m\n' "$1"; }
green() { printf '\033[32m%s\033[0m\n' "$1"; }

cyan $'\n[1/5] Building frontend and backend...'
if [ "$SKIP_BUILD" -eq 0 ]; then
  echo "Building frontend..."
  # Leave NEXT_PUBLIC_API_URL unset so the bundle falls back to same-origin
  # /api — the backend serves this build itself, and a baked-in localhost URL
  # would break the app for anything but a dev machine.
  ( cd "$root/frontend" && NEXT_PUBLIC_API_URL= npm run build )

  echo "Building backend..."
  ( cd "$backend" && npm run build )
fi

cyan $'\n[2/5] Creating staging directory...'
rm -rf "$staging"
mkdir -p "$staging"

cyan $'\n[3/5] Copying production files...'
cp -R "$backend/dist"             "$staging/dist"
cp -R "$root/frontend/out"        "$staging/frontend"
cp -R "$backend/prisma"           "$staging/prisma"
cp    "$backend/prisma.config.ts" "$staging/prisma.config.ts"
# Note: no schema.sql/seed.js bootstrapping here — the launcher runs
# `prisma db push` (via the bundled prisma CLI + prisma/ folder above) against
# the embedded database on every start, which both creates a fresh schema and
# upgrades an existing one in a single, idempotent step. See launcher/src/main.ts.

# package.json without postinstall (avoid prisma generate on install)
node -e '
  const fs = require("fs");
  const pkg = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  delete pkg.scripts.postinstall;
  fs.writeFileSync(process.argv[2], JSON.stringify(pkg, null, 2) + "\n");
' "$backend/package.json" "$staging/package.json"
cp "$backend/package-lock.json" "$staging/package-lock.json"

cyan $'\n[4/5] Installing production dependencies (omit dev)...'
( cd "$staging" && npm ci --omit=dev --ignore-scripts --prefer-offline 2>&1 | grep -v '^npm warn' || true )

cyan $'\n[5/5] Copying pre-generated Prisma client...'
if [ -d "$backend/node_modules/.prisma" ]; then
  rm -rf "$staging/node_modules/.prisma"
  mkdir -p "$staging/node_modules"
  cp -R "$backend/node_modules/.prisma" "$staging/node_modules/.prisma"
fi

# Remove unneeded Prisma platform binaries (keep only wasm)
if [ -d "$staging/node_modules/@prisma/client/runtime" ]; then
  find "$staging/node_modules/@prisma/client/runtime" -name '*.node' -type f -delete 2>/dev/null || true
fi

size=$(du -sm "$staging" | cut -f1)
green $'\n'"Done! backend-release size: ${size} MB"
green "Location: $staging"
