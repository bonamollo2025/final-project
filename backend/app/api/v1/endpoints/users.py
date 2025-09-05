"""
User management API endpoints
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import logging

from app.core.database import get_db
from app.schemas.user import (
    UserCreate, UserUpdate, UserResponse, UserLogin
)

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/", response_model=List[UserResponse])
async def get_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get list of users with pagination"""
    try:
        # Mock response for now
        return [
            UserResponse(
                id=1,
                email="admin@ocrsystem.com",
                username="admin",
                full_name="System Administrator",
                role="admin",
                department="IT",
                phone="+1-555-0123",
                is_active=True,
                is_superuser=True,
                last_login="2024-01-15T10:00:00",
                email_verified_at="2024-01-15T10:00:00",
                created_at="2024-01-15T10:00:00",
                updated_at=None
            )
        ]
    except Exception as e:
        logger.error(f"Error getting users: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get users: {str(e)}")

@router.post("/", response_model=UserResponse)
async def create_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    """Create a new user"""
    try:
        # Mock response for now
        return UserResponse(
            id=2,
            email=user.email,
            username=user.username,
            full_name=user.full_name,
            role=user.role,
            department=user.department,
            phone=user.phone,
            is_active=True,
            is_superuser=False,
            last_login=None,
            email_verified_at=None,
            created_at="2024-01-15T10:00:00",
            updated_at=None
        )
    except Exception as e:
        logger.error(f"Error creating user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create user: {str(e)}")

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific user by ID"""
    try:
        # Mock response for now
        return UserResponse(
            id=user_id,
            email="user@ocrsystem.com",
            username="user",
            full_name="Sample User",
            role="user",
            department="Healthcare",
            phone="+1-555-0456",
            is_active=True,
            is_superuser=False,
            last_login="2024-01-15T09:00:00",
            email_verified_at="2024-01-15T09:00:00",
            created_at="2024-01-15T09:00:00",
            updated_at=None
        )
    except Exception as e:
        logger.error(f"Error getting user {user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get user: {str(e)}")

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    user_update: UserUpdate,
    db: Session = Depends(get_db)
):
    """Update a user"""
    try:
        # Mock response for now
        return UserResponse(
            id=user_id,
            email="user@ocrsystem.com",
            username="user",
            full_name="Updated User",
            role="user",
            department="Healthcare",
            phone="+1-555-0456",
            is_active=True,
            is_superuser=False,
            last_login="2024-01-15T09:00:00",
            email_verified_at="2024-01-15T09:00:00",
            created_at="2024-01-15T09:00:00",
            updated_at="2024-01-15T10:00:00"
        )
    except Exception as e:
        logger.error(f"Error updating user {user_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update user: {str(e)}")

@router.post("/login")
async def user_login(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    """User login endpoint"""
    try:
        # Mock response for now
        return {
            "success": True,
            "message": "Login successful",
            "access_token": "mock_jwt_token_here",
            "token_type": "bearer",
            "user": {
                "id": 1,
                "username": login_data.username,
                "role": "user"
            }
        }
    except Exception as e:
        logger.error(f"Error during login: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")
