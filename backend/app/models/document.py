"""
Document models for the OCR System
"""

from sqlalchemy import Column, String, Text, Integer, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from .base import BaseModel

class DocumentCategory(BaseModel):
    """Document category model"""
    
    __tablename__ = "document_categories"
    
    name = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text)
    color = Column(String(7), default="#007bff")  # Hex color code
    
    # Relationships
    documents = relationship("Document", back_populates="category")

class Document(BaseModel):
    """Document model"""
    
    __tablename__ = "documents"
    
    # Basic information
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False)
    file_type = Column(String(10), nullable=False)
    
    # Document metadata
    title = Column(String(255))
    description = Column(Text)
    category_id = Column(Integer, ForeignKey("document_categories.id"))
    ehs_patient_id = Column(String(100))
    
    # Processing status
    status = Column(String(50), default="pending")  # pending, processing, completed, failed
    processing_started_at = Column(String(50))
    processing_completed_at = Column(String(50))
    
    # OCR results
    extracted_text = Column(Text)
    confidence_score = Column(Float)
    pages_processed = Column(Integer, default=1)
    ocr_engine_used = Column(String(50))
    
    # Enhancement results
    statistical_analysis = Column(JSON)
    nlp_processing = Column(JSON)
    computer_vision = Column(JSON)
    machine_learning = Column(JSON)
    deep_learning = Column(JSON)
    
    # EHS integration
    ehs_status = Column(String(50), default="not_sent")  # not_sent, sent, confirmed, failed
    ehs_sent_at = Column(String(50))
    ehs_confirmation = Column(JSON)
    
    # Relationships
    category = relationship("DocumentCategory", back_populates="documents")
    processing_results = relationship("ProcessingResult", back_populates="document")
    ehs_transactions = relationship("EHSTransaction", back_populates="document")
    ehr_records = relationship("EHRRecord", back_populates="document")
    
    def __repr__(self):
        return f"<Document(id={self.id}, filename='{self.filename}', status='{self.status}')>"
