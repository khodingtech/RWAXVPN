@echo off
echo ============================================
echo   RWAXVPN Desktop App - Development Setup
echo ============================================
echo.

cd /d "%~dp0"

echo [1/6] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)
echo Node.js found

echo.
echo [2/6] Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not installed or not in PATH
    pause
    exit /b 1
)
echo npm found

echo.
echo [3/6] Installing main application dependencies...
if exist node_modules rd /s /q node_modules
npm install
if errorlevel 1 (
    echo WARNING: Main dependencies installation failed
)

echo.
echo [4/6] Installing API server dependencies...
cd node-api-server
if exist node_modules rd /s /q node_modules
npm install
if errorlevel 1 (
    echo WARNING: API server dependencies installation failed
)
cd ..

echo.
echo [5/6] Installing React renderer dependencies...
cd src/renderer
if exist node_modules rd /s /q node_modules
npm install
if errorlevel 1 (
    echo WARNING: Renderer dependencies installation failed
)
cd ../..

echo.
echo [6/6] Checking for windows-build-tools...
echo.
echo IMPORTANT: If you don't have Windows build tools installed,
echo run the following command in an elevated PowerShell:
echo.
echo npm install --global windows-build-tools
echo.
echo Or manually install:
echo - Python 3.x
echo - Visual Studio Build Tools 2022
echo - Windows SDK
echo.

echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo To start development:
echo   1. cd app
echo   2. npm run dev
echo.
echo To build the application:
echo   1. cd app
echo   2. npm run build
echo   3. npm run electron:build:win
echo.
echo For full instructions, see POST_BUILD_INSTRUCTIONS.md
echo.

pause
