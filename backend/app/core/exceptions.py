# backend/app/core/exceptions.py
"""
Application exceptions.

Rule: services, dependencies and routers raise these, never a bare HTTPException.
Each one maps to a single HTTP status code. Because they subclass HTTPException,
FastAPI turns them into the usual JSON error response ({"detail": ...}) with no
extra handler, so the frontend sees exactly the same shape as before.
"""

from fastapi import HTTPException, status


class AppException(HTTPException):
    """Base class for every application error. Subclasses fix the status code."""

    status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR
    default_detail: str = "Internal server error"

    def __init__(self, detail: str | None = None, headers: dict[str, str] | None = None):
        super().__init__(
            status_code=self.status_code,
            detail=detail or self.default_detail,
            headers=headers,
        )


class BadRequestException(AppException):
    """400: the request is understood but can't be processed (wrong code, expired link...)."""

    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Bad request"


class UnauthorizedException(AppException):
    """401: authentication is missing or invalid."""

    status_code = status.HTTP_401_UNAUTHORIZED
    default_detail = "Not authenticated"

    def __init__(self, detail: str | None = None):
        super().__init__(detail, headers={"WWW-Authenticate": "Bearer"})


class ForbiddenException(AppException):
    """403: authenticated, but not allowed to do this."""

    status_code = status.HTTP_403_FORBIDDEN
    default_detail = "Not authorized"


class NotFoundException(AppException):
    """404: the requested resource doesn't exist."""

    status_code = status.HTTP_404_NOT_FOUND
    default_detail = "Resource not found"


class ConflictException(AppException):
    """409: the request conflicts with existing data (e.g. duplicate email)."""

    status_code = status.HTTP_409_CONFLICT
    default_detail = "Resource conflict"


class ValidationException(AppException):
    """422: the data breaks a business rule that Pydantic can't check on its own."""

    status_code = 422
    default_detail = "Validation error"


class TooManyRequestsException(AppException):
    """429: rate limited. Pass retry_after (seconds) to send a Retry-After header."""

    status_code = status.HTTP_429_TOO_MANY_REQUESTS
    default_detail = "Too many requests"

    def __init__(self, detail: str | None = None, retry_after: int | None = None):
        headers = {"Retry-After": str(retry_after)} if retry_after is not None else None
        super().__init__(detail, headers=headers)


class InternalServerException(AppException):
    """500: something failed on our side; the detail is safe to show the user."""

    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    default_detail = "Internal server error"
