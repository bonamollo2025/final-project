"""
Processing-related Pydantic schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

class ProcessingResultCreate(BaseModel):
    """Schema for creating a processing result"""
    
    document_id: int
    processing_type: str = Field(..., description="Type of processing: ocr, statistical, nlp, cv, ml, dl")
    processing_status: str = Field(default="pending", description="Processing status")
    algorithm_used: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = None
    version: Optional[str] = None

class ProcessingResultResponse(BaseModel):
    """Schema for processing result response"""
    
    id: int
    document_id: int
    processing_type: str
    processing_status: str
    processing_started_at: datetime
    processing_completed_at: Optional[datetime]
    result_data: Optional[Dict[str, Any]]
    confidence_score: Optional[float]
    processing_time: Optional[float]
    error_message: Optional[str]
    algorithm_used: Optional[str]
    parameters: Optional[Dict[str, Any]]
    version: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class ProcessingMetadataCreate(BaseModel):
    """Schema for creating processing metadata"""
    
    processing_result_id: int
    key: str
    value: str
    data_type: str = Field(default="string", description="Data type: string, number, boolean, json, array")

class ProcessingMetadataResponse(BaseModel):
    """Schema for processing metadata response"""
    
    id: int
    processing_result_id: int
    key: str
    value: str
    data_type: str
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class ProcessingOptions(BaseModel):
    """Schema for processing options"""
    
    ocr_engine: str = Field(default="tesseract", description="OCR engine to use")
    output_format: str = Field(default="text", description="Output format")
    enhancement_modules: list[str] = Field(default_factory=list, description="List of enhancement modules")
    language: str = Field(default="eng", description="Language for processing")
    confidence_threshold: float = Field(default=0.7, description="Minimum confidence threshold")
    timeout_seconds: int = Field(default=300, description="Processing timeout in seconds")
