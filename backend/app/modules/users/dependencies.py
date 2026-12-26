# app/modules/users/dependencies.py

from fastapi import Depends

from app.core.dependencies import get_current_user
from app.core.exceptions import ForbiddenException
from app.modules.users.models import User


def require_job_seeker(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the current user has JOB_SEEKER role."""
    if not current_user.is_job_seeker:
        raise ForbiddenException("Access denied. Job seeker role required.")
    return current_user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the current user has ADMIN or SUPERADMIN role."""
    if not (current_user.is_admin or current_user.is_superadmin):
        raise ForbiddenException("Access denied. Admin role required.")
    return current_user


def require_employer(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the current user has EMPLOYER role."""
    if not current_user.is_employer:
        raise ForbiddenException("Access denied. Employer role required.")
    return current_user


MAX_RESUME_SIZE = 5 * 1024 * 1024
MAX_IMAGE_SIZE = 2 * 1024 * 1024

# content type -> file extensions accepted for it
ALLOWED_RESUME_TYPES = {
    "application/pdf": {".pdf"},
}

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": {".jpg", ".jpeg"},
    "image/png": {".png"},
    "image/webp": {".webp"},
}
