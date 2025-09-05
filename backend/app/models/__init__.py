"""
Database models for the OCR System
"""

from .document import Document, DocumentCategory
from .processing import ProcessingResult, ProcessingMetadata
from .ehs import EHSIntegration, EHSTransaction
from .ehr import EHRRecord
from .user import User
from .base import Base

__all__ = [
    "Base",
    "Document", 
    "DocumentCategory",
    "ProcessingResult",
    "ProcessingMetadata", 
    "EHSIntegration",
    "EHSTransaction",
    "EHRRecord",
    "User"
]
