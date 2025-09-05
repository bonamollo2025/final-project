"""
Processing models for the OCR System
"""

from sqlalchemy import Column, String, Text, Integer, ForeignKey, Float, JSON, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .base import BaseModel

class ProcessingResult(BaseModel):
    """Processing result model"""
    
    __tablename__ = "processing_results"
    
    # Document reference
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    
    # Processing information
    processing_type = Column(String(50), nullable=False)  # ocr, statistical, nlp, cv, ml, dl
    processing_status = Column(String(50), default="pending")  # pending, processing, completed, failed
    processing_started_at = Column(DateTime(timezone=True), server_default=func.now())
    processing_completed_at = Column(DateTime(timezone=True))
    
    # Results
    result_data = Column(JSON)
    confidence_score = Column(Float)
    processing_time = Column(Float)  # seconds
    error_message = Column(Text)
    
    # Algorithm info
    algorithm_used = Column(String(100))
    parameters = Column(JSON)
    version = Column(String(20))
    
    # Relationships
    document = relationship("Document", back_populates="processing_results")
    processing_metadata = relationship("ProcessingMetadata", back_populates="processing_result")
    
    def __repr__(self):
        return f"<ProcessingResult(id={self.id}, type='{self.processing_type}', status='{self.processing_status}')>"

class ProcessingJob(BaseModel):
    """Processing job model for tracking OCR processing"""
    
    __tablename__ = "processing_jobs"
    
    # Document reference
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    
    # Job information
    status = Column(String(50), default="pending")  # pending, processing, completed, failed, cancelled
    options = Column(JSON)  # Processing options
    result = Column(JSON)  # Processing results
    error_message = Column(Text)
    
    # Timestamps
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    
    # Relationships
    document = relationship("Document")
    
    def __repr__(self):
        return f"<ProcessingJob(id={self.id}, document_id={self.document_id}, status='{self.status}')>"

class ProcessingMetadata(BaseModel):
    """Processing metadata model"""
    
    __tablename__ = "processing_metadata"
    
    # Processing result reference
    processing_result_id = Column(Integer, ForeignKey("processing_results.id"), nullable=False)
    
    # Metadata fields
    key = Column(String(100), nullable=False)
    value = Column(Text)
    data_type = Column(String(50))  # string, number, boolean, json, array
    
    # Relationships
    processing_result = relationship("ProcessingResult", back_populates="processing_metadata")
    
    def __repr__(self):
        return f"<ProcessingMetadata(key='{self.key}', value='{self.value}')>"
