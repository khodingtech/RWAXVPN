@echo off
REM RWAXVPN All-in-One Setup Script for Windows
REM One command installs everything

echo ========================================
echo RWAXVPN All-in-One Setup
echo ========================================

REM Check if Docker Desktop is running
docker info >NUL 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Docker Desktop is not running or not installed.
    echo Please install Docker Desktop: https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)

set SCRIPT_DIR=%~dp0
cd /d "%SCRIPT_DIR%.."

echo Stopping existing containers...
docker-compose down 2>nul

echo Building and starting services...
docker-compose up -d --build

echo Waiting for services to be ready...
timeout /t 10 /nobreak >NUL

echo Running database migrations...
docker-compose exec api npx ts-node src/db/migrate.ts

echo Seeding Johannesburg node...
docker-compose exec api npx ts-node src/seed.ts

echo.
echo ========================================
echo RWAXVPN is now running!
echo ========================================
echo.
echo API Base URL: http://localhost:3000
echo Agent WebSocket: ws://localhost:3001
echo Database: postgresql://rwaxvpn:rwaxvpn@localhost:5432/rwaxvpn
echo Redis: redis://localhost:6379
echo.
echo To stop the service: cd "%SCRIPT_DIR%.." && docker-compose down
echo To view logs: docker-compose logs -f
echo.
echo Next steps:
echo 1. Build the Flutter Android client: cd app && flutter build apk
echo 2. Install the APK on your Android device
echo 3. Open the app, register an account, and connect!
echo.
echo ========================================

pause
