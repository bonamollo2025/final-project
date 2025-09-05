"""
EHS Integration API endpoints
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import logging

from app.core.database import get_db
from app.schemas.ehs import (
    EHSIntegrationCreate, EHSIntegrationUpdate, EHSIntegrationResponse,
    EHSTransactionCreate, EHSTransactionResponse, EHSHealthCheck
)

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/integrations", response_model=List[EHSIntegrationResponse])
async def get_ehs_integrations(db: Session = Depends(get_db)):
    """Get list of EHS integrations"""
    try:
        # Mock response for now
        return [
            EHSIntegrationResponse(
                id=1,
                name="Sample EHS",
                system_type="epic",
                description="Sample EHS integration",
                api_endpoint="https://sample-ehs.com/api",
                username="user@sample.com",
                is_active=True,
                timeout_seconds=30,
                retry_attempts=3,
                auth_type="api_key",
                last_health_check=None,
                health_status="unknown",
                error_count=0,
                created_at="2024-01-15T10:00:00",
                updated_at=None
            )
        ]
    except Exception as e:
        logger.error(f"Error getting EHS integrations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get EHS integrations: {str(e)}")

@router.post("/integrations", response_model=EHSIntegrationResponse)
async def create_ehs_integration(
    integration: EHSIntegrationCreate,
    db: Session = Depends(get_db)
):
    """Create new EHS integration"""
    try:
        # Mock response for now
        return EHSIntegrationResponse(
            id=1,
            name=integration.name,
            system_type=integration.system_type,
            description=integration.description,
            api_endpoint=str(integration.api_endpoint),
            username=integration.username,
            is_active=True,
            timeout_seconds=integration.timeout_seconds,
            retry_attempts=integration.retry_attempts,
            auth_type=integration.auth_type,
            last_health_check=None,
            health_status="unknown",
            error_count=0,
            created_at="2024-01-15T10:00:00",
            updated_at=None
        )
    except Exception as e:
        logger.error(f"Error creating EHS integration: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create EHS integration: {str(e)}")

@router.get("/health", response_model=List[EHSHealthCheck])
async def check_ehs_health(db: Session = Depends(get_db)):
    """Check health of all EHS integrations"""
    try:
        # Mock response for now
        return [
            EHSHealthCheck(
                integration_id=1,
                name="Sample EHS",
                status="healthy",
                response_time=150,
                last_check="2024-01-15T10:00:00"
            )
        ]
    except Exception as e:
        logger.error(f"Error checking EHS health: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to check EHS health: {str(e)}")
