#!/bin/bash

# OCR System Complete Startup Script
# This script starts both the backend and frontend services

set -e  # Exit on any error

echo "🚀 Starting OCR System (Backend + Frontend)..."
echo "================================================"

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

# Check if we're in the right directory
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    print_error "Please run this script from the ocr-system root directory."
    print_status "Expected structure:"
    print_status "  ocr-system/"
    print_status "  ├── backend/"
    print_status "  ├── frontend/"
    print_status "  └── start_all.sh"
    exit 1
fi

# Check if the startup scripts exist
if [ ! -f "backend/start_backend.sh" ]; then
    print_error "Backend startup script not found: backend/start_backend.sh"
    exit 1
fi

if [ ! -f "frontend/start_frontend.sh" ]; then
    print_error "Frontend startup script not found: frontend/start_frontend.sh"
    exit 1
fi

# Make scripts executable
print_status "Making startup scripts executable..."
chmod +x backend/start_backend.sh
chmod +x frontend/start_frontend.sh

# Check if tmux is available for running multiple terminals
if command -v tmux &> /dev/null; then
    print_status "Using tmux to start both services..."
    
    # Create a new tmux session
    tmux new-session -d -s ocr-system
    
    # Split the window horizontally
    tmux split-window -h -t ocr-system
    
    # Start backend in the left pane
    tmux send-keys -t ocr-system:0.0 "cd backend && ./start_backend.sh" Enter
    
    # Start frontend in the right pane
    tmux send-keys -t ocr-system:0.1 "cd frontend && ./start_frontend.sh" Enter
    
    # Attach to the session
    print_success "Both services started in tmux session 'ocr-system'"
    print_status "Use 'tmux attach -t ocr-system' to view the services"
    print_status "Use 'tmux kill-session -t ocr-system' to stop both services"
    echo ""
    print_status "Services will be available at:"
    print_status "  🌐 Frontend: http://localhost:3000"
    print_status "  🔧 Backend: http://localhost:8000"
    print_status "  📚 API Docs: http://localhost:8000/docs"
    
    # Ask if user wants to attach to tmux
    echo ""
    read -p "Do you want to attach to the tmux session now? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        tmux attach -t ocr-system
    fi

elif command -v osascript &> /dev/null; then
    # macOS - use osascript to open new terminal windows
    print_status "Using macOS Terminal to start both services..."
    
    # Start backend in a new terminal window
    osascript -e 'tell application "Terminal" to do script "cd '$(pwd)'/backend && ./start_backend.sh"'
    
    # Start frontend in another new terminal window
    osascript -e 'tell application "Terminal" to do script "cd '$(pwd)'/frontend && ./start_frontend.sh"'
    
    print_success "Both services started in separate Terminal windows"
    echo ""
    print_status "Services will be available at:"
    print_status "  🌐 Frontend: http://localhost:3000"
    print_status "  🔧 Backend: http://localhost:8000"
    print_status "  📚 API Docs: http://localhost:8000/docs"

else
    # Fallback - start services sequentially
    print_warning "tmux not available. Starting services sequentially..."
    print_status "You'll need to open a new terminal to start the frontend after the backend starts."
    echo ""
    print_status "Starting backend first..."
    echo ""
    
    # Start backend
    cd backend && ./start_backend.sh
fi
