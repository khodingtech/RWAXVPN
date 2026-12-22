#!/bin/bash
# RWAXVPN All-in-One Setup Script
# For Linux/macOS - one command installs everything

set -e

echo "========================================"
echo "RWAXVPN All-in-One Setup"
echo "========================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "ERROR: Docker is required but not installed."
    echo "Please install Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "ERROR: Docker Compose is required but not installed."
    echo "Please install Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."

echo "Stopping existing containers..."
docker-compose down 2>/dev/null || true

echo "Building and starting services..."
docker-compose up -d --build

echo "Waiting for services to be ready..."
sleep 10

echo "Running database migrations..."
docker-compose exec api npx ts-node src/db/migrate.ts

echo "Seeding Johannesburg node..."
docker-compose exec api npx ts-node src/seed.ts

echo ""
echo "========================================"
echo "RWAXVPN is now running!"
echo "========================================"
echo ""
echo "API Base URL: http://localhost:3000"
echo "Agent WebSocket: ws://localhost:3001"
echo "Database: postgresql://rwaxvpn:rwaxvpn@localhost:5432/rwaxvpn"
echo "Redis: redis://localhost:6379"
echo ""
echo "To stop the service: cd $SCRIPT_DIR/.. && docker-compose down"
echo "To view logs: docker-compose logs -f"
echo ""
echo "Next steps:"
echo "1. Build the Flutter Android client: cd app && flutter build apk"
echo "2. Install the APK on your device"
echo "3. Open the app, register an account, and connect!"
echo ""
echo "========================================"
