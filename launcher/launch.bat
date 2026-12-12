@echo off
REM Launch the Abdelrhman FP&A launcher in development, on Windows.
REM The macOS/Linux equivalent is launch.sh.
REM
REM %~dp0 is this script's own directory, so the checkout can live anywhere.
cd /d "%~dp0"

if not exist node_modules (
  echo ==^> Installing launcher dependencies...
  call npm install
)

echo ==^> Compiling TypeScript...
call npx tsc

echo ==^> Starting launcher...
npx electron dist/main.js %*
