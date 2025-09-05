"""
Document API endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import logging

from app.core.database import get_db
from app.schemas.document import (
    DocumentCreate, DocumentUpdate, DocumentResponse, 
    DocumentList, ProcessingOptions
)
from app.services.document_service import DocumentService
from app.services.ocr_service import OCRService
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    category_id: Optional[int] = Form(None),
    ehs_patient_id: Optional[str] = Form(None),
    enhancement_modules: Optional[str] = Form("[]"),
    output_format: str = Form("text"),
    db: Session = Depends(get_db)
):
    """Upload and process a document"""
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file provided")
        
        # Check file size
        if file.size and file.size > settings.MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400, 
                detail=f"File size exceeds maximum limit of {settings.MAX_FILE_SIZE} bytes"
            )
        
        # Check file extension
        file_ext = file.filename.split('.')[-1].lower()
        if f".{file_ext}" not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"File type .{file_ext} not allowed. Allowed types: {settings.ALLOWED_EXTENSIONS}"
            )
        
        # Create document
        document_service = DocumentService(db)
        document = await document_service.create_document(
            file=file,
            title=title,
            description=description,
            category_id=category_id,
            ehs_patient_id=ehs_patient_id
        )
        
        # Process document with OCR
        ocr_service = OCRService(db)
        processing_options = ProcessingOptions(
            output_format=output_format,
            enhancement_modules=enhancement_modules.split(',') if enhancement_modules else []
        )
        
        # Start processing in background
        await ocr_service.process_document_async(document.id, processing_options)
        
        return document
        
    except Exception as e:
        logger.error(f"Error uploading document: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@router.get("/", response_model=DocumentList)
async def get_documents(
    skip: int = 0,
    limit: int = 100,
    category_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get list of documents with pagination"""
    try:
        document_service = DocumentService(db)
        documents, total = await document_service.get_documents(
            skip=skip,
            limit=limit,
            category_id=category_id,
            status=status
        )
        
        pages = (total + limit - 1) // limit
        current_page = (skip // limit) + 1
        
        return DocumentList(
            documents=documents,
            total=total,
            page=current_page,
            size=limit,
            pages=pages
        )
        
    except Exception as e:
        logger.error(f"Error getting documents: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get documents: {str(e)}")

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific document by ID"""
    try:
        document_service = DocumentService(db)
        document = await document_service.get_document(document_id)
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return document
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get document: {str(e)}")

@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    document_id: int,
    document_update: DocumentUpdate,
    db: Session = Depends(get_db)
):
    """Update a document"""
    try:
        document_service = DocumentService(db)
        document = await document_service.update_document(document_id, document_update)
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return document
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update document: {str(e)}")

@router.delete("/{document_id}")
async def delete_document(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Delete a document"""
    try:
        document_service = DocumentService(db)
        success = await document_service.delete_document(document_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return {"success": True, "message": "Document deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete document: {str(e)}")

@router.get("/{document_id}/file")
async def get_document_file(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Get document file for preview (not download)"""
    try:
        document_service = DocumentService(db)
        file_path = await document_service.get_document_file_path(document_id)
        
        if not file_path:
            raise HTTPException(status_code=404, detail="Document file not found")
        
        # Check if file actually exists on disk
        from pathlib import Path
        if not Path(file_path).exists():
            raise HTTPException(status_code=404, detail="Document file not found on disk")
        
        # Return file for preview with appropriate headers
        from fastapi.responses import FileResponse
        return FileResponse(
            file_path, 
            media_type='application/octet-stream',
            headers={
                'Content-Disposition': 'inline',  # Preview instead of download
                'Cache-Control': 'public, max-age=3600'
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting document file {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get document file: {str(e)}")

@router.get("/{document_id}/download")
async def download_document(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Download a document file"""
    try:
        document_service = DocumentService(db)
        file_path = await document_service.get_document_file_path(document_id)
        
        if not file_path:
            raise HTTPException(status_code=404, detail="Document file not found")
        
        # Check if file actually exists on disk
        from pathlib import Path
        if not Path(file_path).exists():
            raise HTTPException(status_code=404, detail="Document file not found on disk")
        
        # Return file for download
        from fastapi.responses import FileResponse
        return FileResponse(file_path, filename=f"document_{document_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error downloading document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to download document: {str(e)}")

@router.get("/{document_id}/processing-status")
async def get_processing_status(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Get the processing status of a document"""
    try:
        # Get the latest processing job for this document
        from app.models.processing import ProcessingJob
        processing_job = db.query(ProcessingJob).filter(
            ProcessingJob.document_id == document_id
        ).order_by(ProcessingJob.created_at.desc()).first()
        
        if not processing_job:
            raise HTTPException(status_code=404, detail="No processing job found for this document")
        
        return {
            "document_id": document_id,
            "processing_id": processing_job.id,
            "status": processing_job.status,
            "result": processing_job.result,
            "error_message": processing_job.error_message,
            "started_at": processing_job.started_at,
            "completed_at": processing_job.completed_at
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting processing status for document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get processing status: {str(e)}")

@router.get("/{document_id}/extracted-text")
async def get_extracted_text(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Get the extracted and corrected text from a document"""
    try:
        document_service = DocumentService(db)
        document = await document_service.get_document(document_id)
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        if not document.extracted_text:
            raise HTTPException(status_code=404, detail="No extracted text available for this document")
        
        return {
            "document_id": document_id,
            "extracted_text": document.extracted_text,
            "confidence_score": document.confidence_score,
            "status": document.status,
            "processing_completed_at": document.processing_completed_at
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting extracted text for document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get extracted text: {str(e)}")

@router.post("/{document_id}/insert-to-ehs")
async def insert_to_ehs(
    document_id: int,
    patient_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Insert processed document content into EHR system"""
    try:
        from app.services.ehs_service import EHSService
        from app.services.ehr_service import EHRService
        from app.schemas.ehr import EHRRecordCreate
        
        # Get document details
        document_service = DocumentService(db)
        document = await document_service.get_document(document_id)
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        if not document.extracted_text:
            raise HTTPException(status_code=400, detail="No extracted text available for this document")
        
        # Create EHR record
        ehr_service = EHRService(db)
        ehr_record_data = EHRRecordCreate(
            patient_id=patient_id or f"PAT_{document_id:06d}",
            patient_name=f"Patient {document_id:06d}",  # Default patient name
            document_id=document_id,
            document_title=document.title or document.original_filename,
            extracted_text=document.extracted_text,
            corrected_text=document.extracted_text,  # Use extracted text as corrected for now
            status="pending"
        )
        
        ehr_record = await ehr_service.create_ehr_record(ehr_record_data)
        
        # Also simulate EHS insertion for backward compatibility
        ehs_service = EHSService(db)
        ehs_result = await ehs_service.simulate_ehs_insertion(document_id)
        
        return {
            "success": True,
            "message": "Document successfully inserted into EHR system",
            "document_id": document_id,
            "ehr_record_id": ehr_record.id,
            "ehs_result": ehs_result
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error inserting document {document_id} to EHR: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to insert to EHR: {str(e)}")

@router.get("/{document_id}/ehs-status")
async def get_ehs_status(
    document_id: int,
    db: Session = Depends(get_db)
):
    """Get EHR integration status for a document"""
    try:
        from app.services.ehs_service import EHSService
        
        ehs_service = EHSService(db)
        status = await ehs_service.get_ehs_status(document_id)
        
        return status
        
    except Exception as e:
        logger.error(f"Error getting EHR status for document {document_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get EHR status: {str(e)}")
