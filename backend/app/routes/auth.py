"""
Authentication routes.
"""

from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, EmailStr

from backend.app.config import get_settings
from backend.db.auth import (
    create_session,
    create_user,
    delete_session,
    verify_session,
    verify_user,
)

router = APIRouter(prefix="/auth", tags=["auth"])

settings = get_settings()


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    token: str
    user: dict


async def get_current_user(authorization: Optional[str] = Header(None, alias="Authorization")) -> Optional[dict]:
    """
    Dependency to get current authenticated user.
    Extracts token from Authorization header.
    """
    if not authorization or not authorization.startswith("Bearer "):
        return None
    
    token_value = authorization.replace("Bearer ", "")
    user = await verify_session(token_value)
    
    if not user:
        return None
    
    return user


@router.post("/signup", response_model=AuthResponse)
async def signup(payload: SignupRequest):
    """Create a new user account."""
    try:
        user = await create_user(payload.email, payload.password, payload.name)
        token = await create_session(user["id"])
        return {"token": token, "user": user}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.post("/login", response_model=AuthResponse)
async def login(payload: LoginRequest):
    """Login with email and password."""
    user = await verify_user(payload.email, payload.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    
    token = await create_session(user["id"])
    return {"token": token, "user": user}


@router.post("/logout")
async def logout(authorization: Optional[str] = Header(None, alias="Authorization")):
    """Logout and invalidate session."""
    if authorization and authorization.startswith("Bearer "):
        token_value = authorization.replace("Bearer ", "")
        await delete_session(token_value)
    return {"status": "logged_out"}


@router.get("/me")
async def get_me(user: Optional[dict] = Depends(get_current_user)):
    """Get current user info."""
    if not user:
        return None
    return {
        "user_id": user.get("id"),
        "email": user.get("email"),
        "name": user.get("name")
    }

