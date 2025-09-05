"""
EHR (Electronic Health Records) service for managing EHR records
"""

import logging
from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from datetime import datetime

from app.models.ehr import EHRRecord
from app.models.document import Document
from app.schemas.ehr import EHRRecordCreate, EHRRecordUpdate

logger = logging.getLogger(__name__)

class EHRService:
    """Service for EHR record operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    async def get_ehr_records(
        self,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
        patient_id: Optional[str] = None
    ) -> Tuple[List[EHRRecord], int]:
        """Get EHR records with pagination and filtering"""
        try:
            query = self.db.query(EHRRecord)
            
            # Apply filters
            if status:
                query = query.filter(EHRRecord.status == status)
            if patient_id:
                query = query.filter(EHRRecord.patient_id == patient_id)
            
            # Get total count
            total = query.count()
            
            # Apply pagination and ordering
            records = query.order_by(EHRRecord.created_at.desc()).offset(skip).limit(limit).all()
            
            return records, total
            
        except Exception as e:
            logger.error(f"Error getting EHR records: {str(e)}")
            raise
    
    async def get_ehr_record(self, record_id: int) -> Optional[EHRRecord]:
        """Get a specific EHR record by ID"""
        try:
            record = self.db.query(EHRRecord).filter(EHRRecord.id == record_id).first()
            return record
            
        except Exception as e:
            logger.error(f"Error getting EHR record {record_id}: {str(e)}")
            raise
    
    async def create_ehr_record(self, record_data: EHRRecordCreate) -> EHRRecord:
        """Create a new EHR record"""
        try:
            # Verify the document exists
            document = self.db.query(Document).filter(Document.id == record_data.document_id).first()
            if not document:
                raise ValueError(f"Document {record_data.document_id} not found")
            
            # Create EHR record
            ehr_record = EHRRecord(
                patient_id=record_data.patient_id,
                patient_name=record_data.patient_name,
                document_id=record_data.document_id,
                document_title=record_data.document_title,
                extracted_text=record_data.extracted_text,
                corrected_text=record_data.corrected_text,
                status=record_data.status,
                notes=record_data.notes
            )
            
            self.db.add(ehr_record)
            self.db.commit()
            self.db.refresh(ehr_record)
            
            logger.info(f"Created EHR record {ehr_record.id} for document {record_data.document_id}")
            return ehr_record
            
        except Exception as e:
            logger.error(f"Error creating EHR record: {str(e)}")
            self.db.rollback()
            raise
    
    async def update_ehr_record(self, record_id: int, record_update: EHRRecordUpdate) -> Optional[EHRRecord]:
        """Update an existing EHR record"""
        try:
            record = self.db.query(EHRRecord).filter(EHRRecord.id == record_id).first()
            if not record:
                return None
            
            # Update fields
            update_data = record_update.dict(exclude_unset=True)
            for field, value in update_data.items():
                setattr(record, field, value)
            
            record.updated_at = datetime.utcnow()
            
            self.db.commit()
            self.db.refresh(record)
            
            logger.info(f"Updated EHR record {record_id}")
            return record
            
        except Exception as e:
            logger.error(f"Error updating EHR record {record_id}: {str(e)}")
            self.db.rollback()
            raise
    
    async def update_ehr_record_status(self, record_id: int, status: str) -> Optional[EHRRecord]:
        """Update EHR record status"""
        try:
            record = self.db.query(EHRRecord).filter(EHRRecord.id == record_id).first()
            if not record:
                return None
            
            record.status = status
            record.updated_at = datetime.utcnow()
            
            self.db.commit()
            self.db.refresh(record)
            
            logger.info(f"Updated EHR record {record_id} status to {status}")
            return record
            
        except Exception as e:
            logger.error(f"Error updating EHR record status {record_id}: {str(e)}")
            self.db.rollback()
            raise
    
    async def delete_ehr_record(self, record_id: int) -> bool:
        """Delete an EHR record"""
        try:
            record = self.db.query(EHRRecord).filter(EHRRecord.id == record_id).first()
            if not record:
                return False
            
            self.db.delete(record)
            self.db.commit()
            
            logger.info(f"Deleted EHR record {record_id}")
            return True
            
        except Exception as e:
            logger.error(f"Error deleting EHR record {record_id}: {str(e)}")
            self.db.rollback()
            raise
    
    async def get_ehr_stats(self) -> dict:
        """Get EHR statistics"""
        try:
            total_records = self.db.query(EHRRecord).count()
            pending_records = self.db.query(EHRRecord).filter(EHRRecord.status == "pending").count()
            approved_records = self.db.query(EHRRecord).filter(EHRRecord.status == "approved").count()
            rejected_records = self.db.query(EHRRecord).filter(EHRRecord.status == "rejected").count()
            
            # Get unique patient count
            total_patients = self.db.query(func.count(func.distinct(EHRRecord.patient_id))).scalar()
            
            return {
                "total_records": total_records,
                "pending_records": pending_records,
                "approved_records": approved_records,
                "rejected_records": rejected_records,
                "total_patients": total_patients
            }
            
        except Exception as e:
            logger.error(f"Error getting EHR stats: {str(e)}")
            raise
