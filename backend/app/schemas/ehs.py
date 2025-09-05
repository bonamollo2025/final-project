"""
EHS Integration Pydantic schemas
"""

from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, Dict, Any
from datetime import datetime

class EHSIntegrationCreate(BaseModel):
    """Schema for creating EHS integration"""
    
    name: str = Field(..., description="Name of the EHS system")
    system_type: str = Field(..., description="Type of EHS system: epic, cerner, allscripts, custom")
    description: Optional[str] = None
    api_endpoint: HttpUrl = Field(..., description="API endpoint URL")
    api_key: str = Field(..., description="API key for authentication")
    username: Optional[str] = None
    password: Optional[str] = None
    timeout_seconds: int = Field(default=30, description="API timeout in seconds")
    retry_attempts: int = Field(default=3, description="Number of retry attempts")
    auth_type: str = Field(default="api_key", description="Authentication type: api_key, oauth, basic")
    auth_config: Optional[Dict[str, Any]] = None

class EHSIntegrationUpdate(BaseModel):
    """Schema for updating EHS integration"""
    
    name: Optional[str] = None
    system_type: Optional[str] = None
    description: Optional[str] = None
    api_endpoint: Optional[HttpUrl] = None
    api_key: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None
    timeout_seconds: Optional[int] = None
    retry_attempts: Optional[int] = None
    auth_type: Optional[str] = None
    auth_config: Optional[Dict[str, Any]] = None

class EHSIntegrationResponse(BaseModel):
    """Schema for EHS integration response"""
    
    id: int
    name: str
    system_type: str
    description: Optional[str]
    api_endpoint: str
    username: Optional[str]
    is_active: bool
    timeout_seconds: int
    retry_attempts: int
    auth_type: str
    last_health_check: Optional[datetime]
    health_status: str
    error_count: int
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class EHSTransactionCreate(BaseModel):
    """Schema for creating EHS transaction"""
    
    document_id: int
    ehs_integration_id: int
    transaction_type: str = Field(..., description="Type of transaction: send_document, get_patient, update_record")
    request_data: Optional[Dict[str, Any]] = None

class EHSTransactionResponse(BaseModel):
    """Schema for EHS transaction response"""
    
    id: int
    document_id: int
    ehs_integration_id: int
    transaction_id: Optional[str]
    transaction_type: str
    status: str
    sent_at: Optional[datetime]
    confirmed_at: Optional[datetime]
    failed_at: Optional[datetime]
    request_data: Optional[Dict[str, Any]]
    response_data: Optional[Dict[str, Any]]
    error_message: Optional[str]
    response_time: Optional[int]
    retry_count: int
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class EHSHealthCheck(BaseModel):
    """Schema for EHS health check response"""
    
    integration_id: int
    name: str
    status: str
    response_time: Optional[int]
    last_check: datetime
    error_message: Optional[str] = None
