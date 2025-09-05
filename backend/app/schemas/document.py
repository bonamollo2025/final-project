"""
Document-related Pydantic schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class DocumentCreate(BaseModel):
    """Schema for creating a new document"""
    
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    ehs_patient_id: Optional[str] = None
    enhancement_modules: Optional[List[str]] = Field(default_factory=list)
    output_format: str = Field(default="text", description="Output format: text, markdown, json, html")

class DocumentUpdate(BaseModel):
    """Schema for updating a document"""
    
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    ehs_patient_id: Optional[str] = None
    status: Optional[str] = None

class DocumentResponse(BaseModel):
    """Schema for document response"""
    
    id: int
    filename: str
    original_filename: str
    file_size: int
    file_type: str
    title: Optional[str]
    description: Optional[str]
    status: str
    confidence_score: Optional[float]
    pages_processed: int
    ocr_engine_used: Optional[str]
    ehs_status: str
    created_at: datetime
    updated_at: Optional[datetime]
    
    # Enhancement results
    statistical_analysis: Optional[Dict[str, Any]]
    nlp_processing: Optional[Dict[str, Any]]
    computer_vision: Optional[Dict[str, Any]]
    machine_learning: Optional[Dict[str, Any]]
    deep_learning: Optional[Dict[str, Any]]
    
    class Config:
        from_attributes = True

class DocumentList(BaseModel):
    """Schema for document list response"""
    
    documents: List[DocumentResponse]
    total: int
    page: int
    size: int
    pages: int

class DocumentCategoryResponse(BaseModel):
    """Schema for document category response"""
    
    id: int
    name: str
    description: Optional[str]
    color: str
    document_count: int
    
    class Config:
        from_attributes = True

class ProcessingOptions(BaseModel):
    """Schema for document processing options"""
    
    ocr_engine: str = Field(default="tesseract", description="OCR engine: tesseract, ollama, hybrid")
    output_format: str = Field(default="text", description="Output format: text, markdown, json, html")
    enhancement_modules: List[str] = Field(default_factory=list, description="List of enhancement modules to run")
    language: str = Field(default="eng", description="Language for OCR processing")
    confidence_threshold: float = Field(default=0.7, description="Minimum confidence threshold")
