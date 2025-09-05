"""
EHR (Electronic Health Records) schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class EHRRecordBase(BaseModel):
    """Base EHR record schema"""
    patient_id: str = Field(..., description="Patient identifier")
    patient_name: str = Field(..., description="Patient name")
    document_id: int = Field(..., description="Associated document ID")
    document_title: str = Field(..., description="Document title")
    extracted_text: str = Field(..., description="Original extracted text")
    corrected_text: str = Field(..., description="AI-corrected text")
    status: str = Field(default="pending", description="Record status: pending, approved, rejected")
    notes: Optional[str] = Field(None, description="Additional notes")

class EHRRecordCreate(EHRRecordBase):
    """Schema for creating EHR records"""
    pass

class EHRRecordUpdate(BaseModel):
    """Schema for updating EHR records"""
    patient_name: Optional[str] = None
    document_title: Optional[str] = None
    extracted_text: Optional[str] = None
    corrected_text: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class EHRRecordStatus(BaseModel):
    """Schema for updating EHR record status"""
    status: str = Field(..., description="New status: pending, approved, rejected")

class EHRRecordResponse(EHRRecordBase):
    """Schema for EHR record responses"""
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class EHRRecordList(BaseModel):
    """Schema for paginated EHR record list"""
    records: List[EHRRecordResponse]
    total: int
    page: int
    size: int
    pages: int

class EHRStats(BaseModel):
    """Schema for EHR statistics"""
    total_records: int
    pending_records: int
    approved_records: int
    rejected_records: int
    total_patients: int
