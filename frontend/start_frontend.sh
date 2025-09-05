#!/bin/bash

# OCR System Frontend Startup Script
# This script sets up and starts the Next.js frontend application

set -e  # Exit on any error

echo "🎨 Starting OCR System Frontend..."
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    print_status "You can download it from: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version)
NODE_MAJOR=$(echo $NODE_VERSION | cut -d. -f1 | sed 's/v//')

if [ "$NODE_MAJOR" -lt 18 ]; then
    print_error "Node.js 18+ is required. Current version: $NODE_VERSION"
    print_status "Please upgrade Node.js to version 18 or higher."
    exit 1
fi

print_success "Node.js $NODE_VERSION detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_success "npm $(npm --version) detected"

# Check if package.json exists
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please ensure you're in the correct directory."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
    print_success "Dependencies installed"
else
    print_status "Dependencies already installed"
    print_status "Checking for updates..."
    npm update
fi

# Check if .env.local exists, if not create a basic one
if [ ! -f ".env.local" ]; then
    print_status "Creating .env.local file..."
    cat > .env.local << EOF
# OCR System Frontend Environment Variables
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=OCR System
EOF
    print_success ".env.local created"
else
    print_status ".env.local already exists"
fi

# Display startup information
echo ""
echo "=================================="
print_success "Frontend setup complete!"
echo "=================================="
echo ""
print_status "Starting Next.js development server..."
echo ""
print_status "🌐 Frontend URL: http://localhost:3000"
print_status "📚 Next.js Docs: https://nextjs.org/docs"
print_status "🔧 Development Mode: Enabled"
echo ""
print_status "Press Ctrl+C to stop the server"
echo ""

# Start the development server
npm run dev
