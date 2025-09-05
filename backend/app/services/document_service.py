"""
Document service for managing documents
"""

import os
import uuid
import aiofiles
from pathlib import Path
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Tuple, Optional
from app.models.document import Document, DocumentCategory
from app.schemas.document import DocumentCreate, DocumentUpdate
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class DocumentService:
    """Service for document operations"""
    
    def __init__(self, db: Session):
        self.db = db
        self.upload_dir = Path(settings.UPLOAD_DIR)
        self.upload_dir.mkdir(exist_ok=True)
    
    async def create_document(
        self,
        file,
        title: Optional[str] = None,
        description: Optional[str] = None,
        category_id: Optional[int] = None,
        ehs_patient_id: Optional[str] = None
    ) -> Document:
        """Create a new document and save the file"""
        try:
            # Generate unique filename
            file_ext = Path(file.filename).suffix if file.filename else ''
            unique_filename = f"{uuid.uuid4()}{file_ext}"
            file_path = self.upload_dir / unique_filename
            
            # Save file to disk
            async with aiofiles.open(file_path, 'wb') as f:
                content = await file.read()
                await f.write(content)
            
            # Create document record
            document = Document(
                filename=unique_filename,
                original_filename=file.filename,
                file_path=str(file_path),
                file_size=len(content),
                file_type=file_ext[1:] if file_ext else 'unknown',
                title=title or file.filename,
                description=description,
                category_id=category_id,
                ehs_patient_id=ehs_patient_id,
                status="pending"
            )
            
            # Save to database
            self.db.add(document)
            self.db.commit()
            self.db.refresh(document)
            
            logger.info(f"Created document {document.id} with file {file_path}")
            return document
            
        except Exception as e:
            logger.error(f"Error creating document: {str(e)}")
            # Clean up file if database save failed
            if 'file_path' in locals() and file_path.exists():
                file_path.unlink()
            raise
    
    async def get_documents(
        self,
        skip: int = 0,
        limit: int = 100,
        category_id: Optional[int] = None,
        status: Optional[str] = None
    ) -> Tuple[List[Document], int]:
        """Get documents with pagination and filtering"""
        try:
            query = self.db.query(Document)
            
            # Apply filters
            if category_id:
                query = query.filter(Document.category_id == category_id)
            if status:
                query = query.filter(Document.status == status)
            
            # Get total count
            total = query.count()
            
            # Apply pagination
            documents = query.offset(skip).limit(limit).all()
            
            return documents, total
            
        except Exception as e:
            logger.error(f"Error getting documents: {str(e)}")
            raise
    
    async def get_document(self, document_id: int) -> Optional[Document]:
        """Get a specific document by ID"""
        try:
            document = self.db.query(Document).filter(Document.id == document_id).first()
            return document
            
        except Exception as e:
            logger.error(f"Error getting document {document_id}: {str(e)}")
            raise
    
    async def update_document(
        self,
        document_id: int,
        document_update: DocumentUpdate
    ) -> Optional[Document]:
        """Update a document"""
        try:
            document = self.db.query(Document).filter(Document.id == document_id).first()
            if not document:
                return None
            
            # Update fields
            update_data = document_update.dict(exclude_unset=True)
            for field, value in update_data.items():
                setattr(document, field, value)
            
            self.db.commit()
            self.db.refresh(document)
            
            return document
            
        except Exception as e:
            logger.error(f"Error updating document {document_id}: {str(e)}")
            raise
    
    async def delete_document(self, document_id: int) -> bool:
        """Delete a document and its file"""
        try:
            document = self.db.query(Document).filter(Document.id == document_id).first()
            if not document:
                return False
            
            # Delete related records first
            from app.models.processing import ProcessingResult
            from app.models.ehs import EHSTransaction
            from app.models.ehr import EHRRecord
            
            # Delete processing results
            self.db.query(ProcessingResult).filter(ProcessingResult.document_id == document_id).delete()
            
            # Delete EHS transactions
            self.db.query(EHSTransaction).filter(EHSTransaction.document_id == document_id).delete()
            
            # Delete EHR records
            self.db.query(EHRRecord).filter(EHRRecord.document_id == document_id).delete()
            
            # Delete file from disk (if it exists)
            file_path = Path(document.file_path)
            if file_path.exists():
                file_path.unlink()
                logger.info(f"Deleted file: {file_path}")
            else:
                logger.warning(f"File not found on disk: {file_path}")
            
            # Delete from database
            self.db.delete(document)
            self.db.commit()
            
            logger.info(f"Deleted document {document_id} from database")
            return True
            
        except Exception as e:
            logger.error(f"Error deleting document {document_id}: {str(e)}")
            self.db.rollback()
            return False
    
    async def get_document_file_path(self, document_id: int) -> Optional[str]:
        """Get the file path for a document"""
        try:
            document = self.db.query(Document).filter(Document.id == document_id).first()
            if document:
                return document.file_path
            return None
            
        except Exception as e:
            logger.error(f"Error getting file path for document {document_id}: {str(e)}")
            raise
