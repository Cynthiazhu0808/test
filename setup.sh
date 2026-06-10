#!/bin/bash

# Parking Lot Management System - Setup Script

set -e

echo "🅿️  Parking Lot Management System - Setup"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if PostgreSQL is installed or Docker is available
if command -v psql &> /dev/null; then
    echo "✅ PostgreSQL is installed"
    USE_DOCKER=false
elif command -v docker &> /dev/null; then
    echo "⚠️  PostgreSQL not found, but Docker is available"
    echo "You can use docker-compose to set up the database:"
    echo "  docker-compose up -d db"
    USE_DOCKER=true
else
    echo "❌ Neither PostgreSQL nor Docker found"
    echo "Please install one of them:"
    echo "  - PostgreSQL: https://www.postgresql.org/download/"
    echo "  - Docker: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo ""
echo "Setting up Backend..."
echo "---"

cd backend

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=parking_lot_db

PORT=5000
NODE_ENV=development
EOF
    echo "✅ Created .env file"
else
    echo "✅ .env file already exists"
fi

# Install dependencies
echo "Installing dependencies..."
npm install
echo "✅ Backend dependencies installed"

# Build TypeScript
echo "Building TypeScript..."
npm run build
echo "✅ Backend built successfully"

cd ..

echo ""
echo "Setting up Frontend..."
echo "---"

cd frontend

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
REACT_APP_API_URL=http://localhost:5000/api
EOF
    echo "✅ Created .env file"
else
    echo "✅ .env file already exists"
fi

# Install dependencies
echo "Installing dependencies..."
npm install
echo "✅ Frontend dependencies installed"

cd ..

echo ""
echo "=================================================="
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo ""

if [ "$USE_DOCKER" = true ]; then
    echo "1. Start PostgreSQL using Docker:"
    echo "   docker-compose up -d db"
    echo ""
    echo "2. Initialize the database:"
    echo "   docker exec parking-lot-db psql -U postgres -d parking_lot_db -f /docker-entrypoint-initdb.d/schema.sql"
    echo ""
else
    echo "1. Create the PostgreSQL database:"
    echo "   createdb -U postgres parking_lot_db"
    echo ""
    echo "2. Initialize the schema:"
    echo "   psql -U postgres -d parking_lot_db -f backend/src/db/schema.sql"
    echo ""
    echo "3. Insert a test parking lot (optional):"
    echo "   psql -U postgres -d parking_lot_db -c \"INSERT INTO parking_lots (name, capacity) VALUES ('Main Lot', 50);\""
    echo ""
fi

echo "4. Start the backend (in a terminal):"
echo "   cd backend && npm run dev"
echo ""
echo "5. Start the frontend (in another terminal):"
echo "   cd frontend && npm start"
echo ""
echo "6. Open your browser:"
echo "   http://localhost:3000"
echo ""
echo "Happy Parking! 🚗"
