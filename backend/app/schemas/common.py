"""
Common Pydantic schemas for API responses
"""

from pydantic import BaseModel
from typing import Optional, Any, List
from datetime import datetime

class ResponseModel(BaseModel):
    """Standard API response model"""
    
    success: bool
    message: str
    data: Optional[Any] = None
    timestamp: datetime = datetime.utcnow()

class ErrorResponse(BaseModel):
    """Standard error response model"""
    
    success: bool = False
    error: str
    error_code: Optional[str] = None
    details: Optional[Any] = None
    timestamp: datetime = datetime.utcnow()

class PaginationModel(BaseModel):
    """Pagination information"""
    
    page: int
    size: int
    total: int
    pages: int
    has_next: bool
    has_prev: bool

class PaginatedResponse(BaseModel):
    """Paginated response wrapper"""
    
    success: bool = True
    message: str
    data: List[Any]
    pagination: PaginationModel
    timestamp: datetime = datetime.utcnow()
