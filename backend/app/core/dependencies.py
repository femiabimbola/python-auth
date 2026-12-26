# app/core/dependencies.py
from fastapi import Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import verify_token
from app.modules.users.models import User

# Reads "Authorization: Bearer <token>"; auto_error=False so we can fall back to the cookie
security = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    """
    Dependency: returns the logged-in, active User.

    The access token is taken from the Authorization header, or from the
    `access_token` cookie when there is no header.
    """
    token = credentials.credentials if credentials else request.cookies.get("access_token")

    # 1. No token at all: stop before trying to decode anything
    if not token:
        raise UnauthorizedException("Not authenticated")

    # 2. Bad signature, expired, or not an access token
    payload = verify_token(token, expected_type="access")
    if payload is None:
        raise UnauthorizedException("Invalid or expired access token")

    user_id = payload.get("sub")
    if user_id is None:
        raise UnauthorizedException("Invalid token payload")

    # 3. The user must still exist and be active
    user = db.execute(select(User).where(User.id == user_id)).scalar_one_or_none()
    if user is None:
        raise UnauthorizedException("User not found")

    if not user.is_active:
        raise ForbiddenException("User account is deactivated")

    return user


def get_current_active_verified_user(
    user: User = Depends(get_current_user),
) -> User:
    """Dependency: like get_current_user, but the email must also be verified."""
    if not user.is_verified:
        raise ForbiddenException("Email not verified")
    return user
