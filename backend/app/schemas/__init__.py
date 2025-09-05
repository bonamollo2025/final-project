"""
Pydantic schemas for the OCR System API
"""

from .document import DocumentCreate, DocumentUpdate, DocumentResponse, DocumentList
from .processing import ProcessingResultCreate, ProcessingResultResponse
from .ehs import EHSIntegrationCreate, EHSIntegrationUpdate, EHSIntegrationResponse
from .user import UserCreate, UserUpdate, UserResponse
from .common import ResponseModel, ErrorResponse

__all__ = [
    "DocumentCreate",
    "DocumentUpdate", 
    "DocumentResponse",
    "DocumentList",
    "ProcessingResultCreate",
    "ProcessingResultResponse",
    "EHSIntegrationCreate",
    "EHSIntegrationUpdate",
    "EHSIntegrationResponse",
    "UserCreate",
    "UserUpdate",
    "UserResponse",
    "ResponseModel",
    "ErrorResponse"
]
