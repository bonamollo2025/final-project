"""
EHR (Electronic Health Records) models
"""

from sqlalchemy import Column, String, Text, Integer, ForeignKey
from sqlalchemy.orm import relationship
from .base import BaseModel

class EHRRecord(BaseModel):
    """EHR Record model"""
    
    __tablename__ = "ehr_records"
    
    # Patient information
    patient_id = Column(String(100), nullable=False, index=True)
    patient_name = Column(String(255), nullable=False)
    
    # Document reference
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    
    # Document content
    document_title = Column(String(255), nullable=False)
    extracted_text = Column(Text, nullable=False)
    corrected_text = Column(Text, nullable=False)
    
    # Record status
    status = Column(String(50), default="pending", nullable=False)  # pending, approved, rejected
    
    # Additional notes
    notes = Column(Text)
    
    # Relationships
    document = relationship("Document", back_populates="ehr_records")
    
    def __repr__(self):
        return f"<EHRRecord(id={self.id}, patient_id='{self.patient_id}', status='{self.status}')>"
