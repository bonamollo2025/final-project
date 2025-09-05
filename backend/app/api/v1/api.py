"""
Main API router for v1 endpoints
"""

from fastapi import APIRouter
from app.api.v1.endpoints import documents, ehs, ehr, processing, users, system

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(documents.router, prefix="/documents", tags=["documents"])
api_router.include_router(ehs.router, prefix="/ehs", tags=["ehs"])
api_router.include_router(ehr.router, prefix="/ehr", tags=["ehr"])
api_router.include_router(processing.router, prefix="/processing", tags=["processing"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(system.router, prefix="/system", tags=["system"])
