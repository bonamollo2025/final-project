"""
User management Pydantic schemas
"""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    """Schema for creating a new user"""
    
    email: EmailStr = Field(..., description="User email address")
    username: str = Field(..., min_length=3, max_length=100, description="Username")
    full_name: Optional[str] = Field(None, max_length=255, description="Full name")
    password: str = Field(..., min_length=8, description="Password")
    role: str = Field(default="user", description="User role: user, admin, analyst")
    department: Optional[str] = Field(None, max_length=100, description="Department")
    phone: Optional[str] = Field(None, max_length=20, description="Phone number")

class UserUpdate(BaseModel):
    """Schema for updating user information"""
    
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(None, min_length=3, max_length=100)
    full_name: Optional[str] = Field(None, max_length=255)
    role: Optional[str] = None
    department: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    is_active: Optional[bool] = None

class UserResponse(BaseModel):
    """Schema for user response (without sensitive data)"""
    
    id: int
    email: str
    username: str
    full_name: Optional[str]
    role: str
    department: Optional[str]
    phone: Optional[str]
    is_active: bool
    is_superuser: bool
    last_login: Optional[datetime]
    email_verified_at: Optional[datetime]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    """Schema for user login"""
    
    username: str = Field(..., description="Username or email")
    password: str = Field(..., description="Password")

class UserPasswordChange(BaseModel):
    """Schema for password change"""
    
    current_password: str = Field(..., description="Current password")
    new_password: str = Field(..., min_length=8, description="New password")
    confirm_password: str = Field(..., description="Confirm new password")

class UserProfile(BaseModel):
    """Schema for user profile update"""
    
    full_name: Optional[str] = Field(None, max_length=255)
    department: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
