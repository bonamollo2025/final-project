# OCR System with AI Correction & EHR Integration

A modern, full-stack OCR (Optical Character Recognition) system that extracts text from documents, uses AI to correct OCR errors, and integrates with Electronic Health Records (EHR) systems.

## 🚀 Features

### Core Functionality
- **Document Upload**: Support for images (PNG, JPG, etc.) and PDF files
- **OCR Processing**: Extract text using Tesseract OCR engine
- **AI Correction**: Use LangChain with Ollama (qwen3:0.6b) to correct OCR errors
- **EHR Integration**: Insert corrected text into Electronic Health Records
- **Document Management**: View, preview, and manage processed documents

### User Interface
- **Modern Design**: Clean, responsive UI with Tailwind CSS
- **Drag & Drop**: Easy file upload with drag-and-drop support
- **Real-time Processing**: Live status updates during document processing
- **Document Preview**: View original documents and extracted text
- **EHR Review**: Review and approve/reject documents in EHR system

### Technical Features
- **FastAPI Backend**: High-performance Python API
- **Next.js Frontend**: Modern React-based user interface
- **SQLite Database**: Lightweight data storage
- **RESTful API**: Well-structured API endpoints
- **Error Handling**: Comprehensive error handling and user feedback

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (FastAPI)     │◄──►│   (SQLite)      │
│                 │    │                 │    │                 │
│ • Document UI   │    │ • OCR Service   │    │ • Documents     │
│ • EHR Interface │    │ • AI Correction │    │ • Processing    │
│ • File Upload   │    │ • EHR Service   │    │ • EHR Records   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- **Python 3.13+**
- **Node.js 18+**
- **npm** or **yarn**
- **Ollama** (for AI correction)
- **Poppler** (for PDF processing)

### Install Ollama
```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Pull the required model
ollama pull qwen3:0.6b
```

### Install Poppler
```bash
# macOS
brew install poppler

# Ubuntu/Debian
sudo apt-get install poppler-utils

# CentOS/RHEL
sudo yum install poppler-utils
```

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ocr-system
```

### 2. Start the System
```bash
# Start both backend and frontend
./start_all.sh

# Or start individually
./start_backend.sh    # Backend only
./start_frontend.sh   # Frontend only
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## 📁 Project Structure

```
ocr-system/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/v1/         # API endpoints
│   │   ├── core/           # Configuration & database
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic
│   ├── uploads/            # Uploaded files
│   ├── logs/               # Application logs
│   └── requirements.txt    # Python dependencies
├── frontend/               # Next.js frontend
│   ├── src/app/
│   │   ├── components/     # React components
│   │   ├── documents/      # Documents page
│   │   ├── ehr/           # EHR page
│   │   └── services/      # API services
│   └── public/            # Static assets
└── visualizations/        # Analysis charts
```

## 🔧 Configuration

### Backend Configuration
The backend uses environment variables for configuration. Key settings:

```python
# Database
DATABASE_URL = "sqlite:///./ocr_system.db"

# OCR Settings
OCR_CONFIDENCE_THRESHOLD = 60
OCR_LANGUAGE = "eng"

# AI Settings
OLLAMA_BASE_URL = "http://localhost:11434"
OLLAMA_MODEL = "qwen3:0.6b"

# File Upload
MAX_FILE_SIZE = 10MB
ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg"]
```

### Frontend Configuration
The frontend connects to the backend via API:

```typescript
// src/app/services/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'
```

## 📚 API Endpoints

### Documents
- `GET /documents` - List all documents
- `POST /documents/upload` - Upload new document
- `GET /documents/{id}` - Get document details
- `GET /documents/{id}/file` - Preview document file
- `GET /documents/{id}/download` - Download document
- `DELETE /documents/{id}` - Delete document

### Processing
- `POST /processing/start` - Start OCR processing
- `GET /processing/{id}/status` - Get processing status
- `GET /processing/{id}/result` - Get processing result

### EHR
- `GET /ehr/records` - List EHR records
- `GET /ehr/records/{id}` - Get EHR record details
- `PATCH /ehr/records/{id}/status` - Update record status
- `DELETE /ehr/records/{id}` - Delete EHR record
- `GET /ehr/stats` - Get EHR statistics

## 🔄 Workflow

### Document Processing Workflow
1. **Upload**: User uploads document (image/PDF)
2. **OCR**: System extracts text using Tesseract
3. **AI Correction**: LangChain + Ollama corrects OCR errors
4. **Review**: User reviews extracted and corrected text
5. **EHR Integration**: Insert corrected text into EHR system
6. **Approval**: Review and approve/reject in EHR interface

### EHR Workflow
1. **Document Processing**: Complete OCR and AI correction
2. **EHR Creation**: Create EHR record with corrected text
3. **Review**: Medical staff review the record
4. **Approval**: Approve or reject the record
5. **Integration**: Approved records are integrated into EHR system

## 🛠️ Development

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Database Management
```bash
# Access SQLite database
sqlite3 backend/ocr_system.db

# View tables
.tables

# View schema
.schema documents
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
python test_backend.py
```

### API Testing
```bash
# Test document upload
curl -X POST "http://localhost:8000/api/v1/documents/upload" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@sample.pdf"

# Test processing status
curl -X GET "http://localhost:8000/api/v1/processing/1/status"
```

## 📊 Monitoring

### Logs
- **Backend Logs**: `backend/logs/`
- **Application Logs**: Console output
- **Error Logs**: Detailed error information

### Database
- **SQLite Database**: `backend/ocr_system.db`
- **Tables**: documents, processing_results, ehr_records, ehs_transactions

## 🚨 Troubleshooting

### Common Issues

**1. Ollama Connection Error**
```bash
# Check if Ollama is running
ollama list

# Start Ollama service
ollama serve
```

**2. PDF Processing Error**
```bash
# Check Poppler installation
pdftoppm -h

# Install Poppler if missing
brew install poppler  # macOS
```

**3. Database Connection Error**
```bash
# Check database file
ls -la backend/ocr_system.db

# Recreate database
rm backend/ocr_system.db
python backend/main.py
```

**4. Frontend Build Error**
```bash
# Clear Next.js cache
rm -rf frontend/.next
npm run build
```

## 🔒 Security

### File Upload Security
- File type validation
- File size limits
- Secure file storage
- Path traversal protection

### API Security
- Input validation
- SQL injection prevention
- CORS configuration
- Error handling

## 📈 Performance

### Optimization Features
- **Async Processing**: Non-blocking OCR processing
- **File Caching**: Efficient file storage and retrieval
- **Database Indexing**: Optimized database queries
- **Frontend Optimization**: Code splitting and lazy loading

# final-project
This repository contains all the necessary documents for my final masters data science project.
