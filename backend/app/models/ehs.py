"""
EHS Integration models for the OCR System
"""

from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean, JSON, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .base import BaseModel

class EHSIntegration(BaseModel):
    """EHS Integration configuration model"""
    
    __tablename__ = "ehs_integrations"
    
    # Basic information
    name = Column(String(100), nullable=False)
    system_type = Column(String(50))  # epic, cerner, allscripts, custom
    description = Column(Text)
    
    # Connection details
    api_endpoint = Column(String(500), nullable=False)
    api_key = Column(String(255), nullable=False)
    username = Column(String(100))
    password = Column(String(255))
    
    # Configuration
    is_active = Column(Boolean, default=True)
    timeout_seconds = Column(Integer, default=30)
    retry_attempts = Column(Integer, default=3)
    
    # Authentication
    auth_type = Column(String(50), default="api_key")  # api_key, oauth, basic
    auth_config = Column(JSON)
    
    # Health monitoring
    last_health_check = Column(DateTime(timezone=True))
    health_status = Column(String(50), default="unknown")  # healthy, warning, error
    error_count = Column(Integer, default=0)
    
    # Relationships
    transactions = relationship("EHSTransaction", back_populates="ehs_integration")
    
    def __repr__(self):
        return f"<EHSIntegration(id={self.id}, name='{self.name}', system_type='{self.system_type}')>"

class EHSTransaction(BaseModel):
    """EHS Transaction model"""
    
    __tablename__ = "ehs_transactions"
    
    # References
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    ehs_integration_id = Column(Integer, ForeignKey("ehs_integrations.id"), nullable=False)
    
    # Transaction details
    transaction_id = Column(String(100), unique=True, index=True)
    transaction_type = Column(String(50), nullable=False)  # send_document, get_patient, update_record
    
    # Status and timing
    status = Column(String(50), default="pending")  # pending, sent, confirmed, failed
    sent_at = Column(DateTime(timezone=True))
    confirmed_at = Column(DateTime(timezone=True))
    failed_at = Column(DateTime(timezone=True))
    
    # Request and response
    request_data = Column(JSON)
    response_data = Column(JSON)
    error_message = Column(Text)
    
    # Performance metrics
    response_time = Column(Integer)  # milliseconds
    retry_count = Column(Integer, default=0)
    
    # Relationships
    document = relationship("Document", back_populates="ehs_transactions")
    ehs_integration = relationship("EHSIntegration", back_populates="transactions")
    
    def __repr__(self):
        return f"<EHSTransaction(id={self.id}, type='{self.transaction_type}', status='{self.status}')>"
