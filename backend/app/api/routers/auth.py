"""
RecoverAI - Authentication & Identity Router
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_current_user_payload
from app.models.user import User
from app.schemas.auth import Token, UserLogin, UserResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user account")

    token_payload = {"sub": user.id, "email": user.email, "role": user.role}
    access_token = create_access_token(data=token_payload)

    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        email=user.email,
        full_name=user.full_name
    )

@router.post("/demo-login", response_model=Token)
def demo_login(role: str = "ADMIN", db: Session = Depends(get_db)):
    """1-Click instant login for interview demo with selected role."""
    target_email = {
        "ADMIN": "admin@recoverai.fintech",
        "FINANCE_MANAGER": "finance@recoverai.fintech",
        "ANALYST": "analyst@recoverai.fintech"
    }.get(role.upper(), "demo@recoverai.io")

    user = db.query(User).filter(User.email == target_email).first()
    if not user:
        # Fallback to any user
        user = db.query(User).first()

    if not user:
        raise HTTPException(status_code=404, detail="No demo users seeded")

    token_payload = {"sub": user.id, "email": user.email, "role": user.role}
    access_token = create_access_token(data=token_payload)

    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        email=user.email,
        full_name=user.full_name
    )

@router.get("/me", response_model=UserResponse)
def get_me(payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
