#!/bin/bash

# Setup script for Node App-Logic Service

echo "=========================================="
echo "Node App-Logic Service Setup"
echo "=========================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "✓ .env file created"
    echo "⚠️  Please edit .env with your actual values before continuing"
    echo ""
    read -p "Press Enter after you've updated .env..."
fi

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install

# Create logs directory
echo ""
echo "Creating logs directory..."
mkdir -p logs

# Generate Prisma client
echo ""
echo "Generating Prisma client..."
npx prisma generate

# Run migrations
echo ""
echo "Running database migrations..."
npx prisma migrate dev --name init

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "To start the service:"
echo "  npm run start:dev"
echo ""
echo "The service will be available at:"
echo "  http://localhost:5100"
echo ""
echo "API Endpoints:"
echo "  POST /api/student"
echo "  POST /api/teacher"
echo "  POST /api/lesson/generate"
echo "  GET  /api/student/:id/progress"
echo ""
echo "See README.md for complete documentation"
echo "See IMPLEMENTATION_GUIDE.md for all code files"
echo "=========================================="
