"""
User authentication and session management.
"""

import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Dict, Optional

from backend.db.supabase import supabase_insert, supabase_select, supabase_delete


async def create_user(email: str, password: str, name: Optional[str] = None) -> Dict:
    """
    Create a new user account.
    
    Args:
        email: User email address
        password: Plain text password (will be hashed)
        name: Optional user name
    
    Returns:
        User record with id, email, name
    """
    # Check if user already exists
    existing = await supabase_select("users", filters={"email": email}, limit=1)
    if existing:
        raise ValueError("User with this email already exists")
    
    # Hash password
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    # Create user record
    user_data = {
        "email": email.lower().strip(),
        "password_hash": password_hash,
        "name": name or email.split("@")[0],
        "created_at": datetime.utcnow().isoformat(),
    }
    
    result = await supabase_insert("users", user_data)
    user = result.data[0] if result.data else user_data
    
    # Return without password hash
    return {
        "id": str(user.get("id") or user.get("user_id")),
        "email": user["email"],
        "name": user.get("name"),
    }


async def verify_user(email: str, password: str) -> Optional[Dict]:
    """
    Verify user credentials and return user info.
    
    Args:
        email: User email
        password: Plain text password
    
    Returns:
        User record if valid, None otherwise
    """
    users = await supabase_select("users", filters={"email": email.lower().strip()}, limit=1)
    if not users:
        return None
    
    user = users[0]
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    if user.get("password_hash") != password_hash:
        return None
    
    return {
        "id": str(user.get("id") or user.get("user_id")),
        "email": user["email"],
        "name": user.get("name"),
    }


async def create_session(user_id: str) -> str:
    """
    Create a new session token for a user.
    
    Args:
        user_id: User identifier (UUID string)
    
    Returns:
        Session token
    """
    token = secrets.token_urlsafe(32)
    expires_at = datetime.utcnow() + timedelta(days=30)
    
    session_data = {
        "user_id": user_id,  # This should be UUID
        "token": token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.utcnow().isoformat(),
    }
    
    await supabase_insert("sessions", session_data)
    return token


async def verify_session(token: str) -> Optional[Dict]:
    """
    Verify a session token and return user info.
    
    Args:
        token: Session token
    
    Returns:
        User record if valid, None otherwise
    """
    sessions = await supabase_select("sessions", filters={"token": token}, limit=1)
    if not sessions:
        return None
    
    session = sessions[0]
    expires_at = datetime.fromisoformat(session["expires_at"].replace("Z", "+00:00"))
    
    if datetime.utcnow() > expires_at:
        return None
    
    # Get user info
    user_id = session["user_id"]
    users = await supabase_select("users", filters={"id": user_id}, limit=1)
    if not users:
        return None
    
    user = users[0]
    return {
        "id": str(user.get("id") or user.get("user_id")),
        "email": user["email"],
        "name": user.get("name"),
    }


async def delete_session(token: str) -> None:
    """Delete a session token."""
    await supabase_delete("sessions", {"token": token})

