"""
User model for authentication and user management
"""

from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.sql import func
from .base import BaseModel

class User(BaseModel):
    """User model"""
    
    __tablename__ = "users"
    
    # Basic information
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    full_name = Column(String(255))
    
    # Authentication
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    
    # Profile
    role = Column(String(50), default="user")  # user, admin, analyst
    department = Column(String(100))
    phone = Column(String(20))
    
    # Timestamps
    last_login = Column(DateTime(timezone=True))
    email_verified_at = Column(DateTime(timezone=True))
    
    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', email='{self.email}')>"
