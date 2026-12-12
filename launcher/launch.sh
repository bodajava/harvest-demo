#!/usr/bin/env bash
# Launch the Abdelrhman FP&A launcher in development, on macOS or Linux.
# The Windows equivalent is launch.bat.
#
# Unlike launch.bat this resolves its own location, so the checkout can live
# anywhere and the script still works.
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -d node_modules ]; then
  echo "==> Installing launcher dependencies…"
  npm install
fi

echo "==> Compiling TypeScript…"
npx tsc

echo "==> Starting launcher…"
exec npx electron dist/main.js "$@"
