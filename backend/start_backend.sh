#!/bin/bash

# OCR System Backend Startup Script
# This script sets up and starts the FastAPI backend server

set -e  # Exit on any error

echo "🚀 Starting OCR System Backend..."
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

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    print_error "Python 3 is not installed. Please install Python 3.9+ first."
    exit 1
fi

# Check Python version
PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
PYTHON_MAJOR=$(echo $PYTHON_VERSION | cut -d. -f1)
PYTHON_MINOR=$(echo $PYTHON_VERSION | cut -d. -f2)

if [ "$PYTHON_MAJOR" -lt 3 ] || ([ "$PYTHON_MAJOR" -eq 3 ] && [ "$PYTHON_MINOR" -lt 9 ]); then
    print_error "Python 3.9+ is required. Current version: $PYTHON_VERSION"
    exit 1
fi

print_success "Python $PYTHON_VERSION detected"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    print_status "Creating virtual environment..."
    python3 -m venv venv
    print_success "Virtual environment created"
else
    print_status "Virtual environment already exists"
fi

# Activate virtual environment
print_status "Activating virtual environment..."
source venv/bin/activate

# Check if requirements-simple.txt exists
if [ ! -f "requirements-simple.txt" ]; then
    print_error "requirements-simple.txt not found. Please ensure you're in the correct directory."
    exit 1
fi

# Install/upgrade pip
print_status "Upgrading pip..."
pip install --upgrade pip

# Install dependencies from simplified requirements
print_status "Installing dependencies from simplified requirements..."
pip install -r requirements-simple.txt

# Create necessary directories
print_status "Creating necessary directories..."
mkdir -p uploads
mkdir -p logs

# Check if main.py exists
if [ ! -f "main.py" ]; then
    print_error "main.py not found. Please ensure you're in the correct directory."
    exit 1
fi

# Display startup information
echo ""
echo "=================================="
print_success "Backend setup complete!"
echo "=================================="
echo ""
print_status "Starting FastAPI server..."
echo ""
print_status "📚 API Documentation: http://localhost:8000/docs"
print_status "🔍 Health Check: http://localhost:8000/health"
print_status "📁 Upload Directory: ./uploads"
print_status "📝 Logs Directory: ./logs"
echo ""
print_status "Press Ctrl+C to stop the server"
echo ""

# Start the server
python main.py
