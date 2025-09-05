"""
EHR (Electronic Health Records) API endpoints
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import logging

from app.core.database import get_db
from app.schemas.ehr import (
    EHRRecordCreate, EHRRecordUpdate, EHRRecordResponse,
    EHRRecordList, EHRRecordStatus
)
from app.services.ehr_service import EHRService

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/records", response_model=EHRRecordList)
async def get_ehr_records(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    patient_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get list of EHR records with pagination and filtering"""
    try:
        ehr_service = EHRService(db)
        records, total = await ehr_service.get_ehr_records(
            skip=skip,
            limit=limit,
            status=status,
            patient_id=patient_id
        )
        
        pages = (total + limit - 1) // limit
        current_page = (skip // limit) + 1
        
        return EHRRecordList(
            records=records,
            total=total,
            page=current_page,
            size=limit,
            pages=pages
        )
        
    except Exception as e:
        logger.error(f"Error getting EHR records: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get EHR records: {str(e)}")

@router.get("/records/{record_id}", response_model=EHRRecordResponse)
async def get_ehr_record(
    record_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific EHR record by ID"""
    try:
        ehr_service = EHRService(db)
        record = await ehr_service.get_ehr_record(record_id)
        
        if not record:
            raise HTTPException(status_code=404, detail="EHR record not found")
        
        return record
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting EHR record {record_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get EHR record: {str(e)}")

@router.post("/records", response_model=EHRRecordResponse)
async def create_ehr_record(
    record: EHRRecordCreate,
    db: Session = Depends(get_db)
):
    """Create a new EHR record"""
    try:
        ehr_service = EHRService(db)
        new_record = await ehr_service.create_ehr_record(record)
        return new_record
        
    except Exception as e:
        logger.error(f"Error creating EHR record: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create EHR record: {str(e)}")

@router.put("/records/{record_id}", response_model=EHRRecordResponse)
async def update_ehr_record(
    record_id: int,
    record_update: EHRRecordUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing EHR record"""
    try:
        ehr_service = EHRService(db)
        updated_record = await ehr_service.update_ehr_record(record_id, record_update)
        
        if not updated_record:
            raise HTTPException(status_code=404, detail="EHR record not found")
        
        return updated_record
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating EHR record {record_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update EHR record: {str(e)}")

@router.patch("/records/{record_id}/status", response_model=EHRRecordResponse)
async def update_ehr_record_status(
    record_id: int,
    status_update: EHRRecordStatus,
    db: Session = Depends(get_db)
):
    """Update EHR record status (approve/reject)"""
    try:
        ehr_service = EHRService(db)
        updated_record = await ehr_service.update_ehr_record_status(record_id, status_update.status)
        
        if not updated_record:
            raise HTTPException(status_code=404, detail="EHR record not found")
        
        return updated_record
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating EHR record status {record_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update EHR record status: {str(e)}")

@router.delete("/records/{record_id}")
async def delete_ehr_record(
    record_id: int,
    db: Session = Depends(get_db)
):
    """Delete an EHR record"""
    try:
        ehr_service = EHRService(db)
        success = await ehr_service.delete_ehr_record(record_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="EHR record not found")
        
        return {"message": "EHR record deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting EHR record {record_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete EHR record: {str(e)}")

@router.get("/stats")
async def get_ehr_stats(db: Session = Depends(get_db)):
    """Get EHR statistics"""
    try:
        ehr_service = EHRService(db)
        stats = await ehr_service.get_ehr_stats()
        return stats
        
    except Exception as e:
        logger.error(f"Error getting EHR stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get EHR stats: {str(e)}")
