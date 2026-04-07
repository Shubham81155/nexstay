from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Admin
from app.schemas import AdminLogin
import hashlib

router = APIRouter()

def hash_password(password: str) -> str:
    """Hash password using MD5 (for compatibility with existing database)"""
    return hashlib.md5(password.encode()).hexdigest()

@router.post("/login")
def login(admin_login: AdminLogin, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.username == admin_login.username).first()
    
    if not admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    # Compare hashed password
    input_password_hash = hash_password(admin_login.password)
    
    if input_password_hash != admin.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    return {
        "message": "Login successful",
        "admin_id": admin.admin_id,
        "username": admin.username,
        "email": getattr(admin, 'email', None)
    }
