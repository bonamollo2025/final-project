#!/bin/bash

echo "🚀 Setting up OCR System with Complete Workflow"
echo "=============================================="

# Check if we're in the right directory
if [ ! -f "README.md" ]; then
    echo "❌ Please run this script from the OCR system root directory"
    exit 1
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install requirements
echo "Installing Python packages..."
pip install --upgrade pip
pip install -r requirements.txt

# Install additional system dependencies for OCR
echo "Installing system dependencies for OCR..."

# Check OS and install appropriate packages
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    echo "Detected macOS - installing dependencies via Homebrew..."
    if command -v brew &> /dev/null; then
        brew install tesseract poppler
    else
        echo "⚠️  Homebrew not found. Please install tesseract and poppler manually:"
        echo "   brew install tesseract poppler"
    fi
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    echo "Detected Linux - installing dependencies via apt..."
    sudo apt-get update
    sudo apt-get install -y tesseract-ocr poppler-utils
else
    echo "⚠️  Unsupported OS. Please install tesseract and poppler manually."
fi

# Create uploads directory
mkdir -p uploads

# Initialize database
echo "🗄️  Initializing database..."
python -c "
from app.core.database import engine
from app.models.base import Base
Base.metadata.create_all(bind=engine)
print('Database initialized successfully')
"

cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend

if [ ! -d "node_modules" ]; then
    npm install
else
    echo "Frontend dependencies already installed"
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🔧 To start the system:"
echo "   1. Start Ollama (if you want AI correction):"
echo "      ollama serve"
echo "      ollama pull qwen2.5:0.5b"
echo ""
echo "   2. Start the backend:"
echo "      cd backend && source venv/bin/activate && python main.py"
echo ""
echo "   3. Start the frontend (in another terminal):"
echo "      cd frontend && npm run dev"
echo ""
echo "🌐 The system will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo ""
echo "📋 Workflow:"
echo "   1. Upload document (PDF, PNG, JPG, etc.)"
echo "   2. OCR extracts text automatically"
echo "   3. AI corrects and enhances the text"
echo "   4. Review the corrected content"
echo "   5. Insert into EHR system"
echo ""
echo "🎉 Your OCR system is ready to use!"
