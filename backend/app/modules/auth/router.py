# app/modules/auth/router.py
"""
Auth endpoints. Routers stay thin: read the request, call one service function,
return its result. Errors are raised by the services as app exceptions
(app/core/exceptions.py); anything unexpected is logged and turned into a 500
by the global handler in app/main.py.
"""
from fastapi import APIRouter, Depends, status, Request, BackgroundTasks
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.auth.schemas import (
    UserLogin,
    TokenResponse,
    RefreshRequest,
    MessageResponse,
    RegistrationResponse,
    PasswordResetRequest,
    PasswordResetVerify,
    VerifyEmailRequest,
    ResendVerificationRequest,
)
from app.modules.users.schemas import UserCreate
from app.modules.auth import services

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=RegistrationResponse, status_code=status.HTTP_201_CREATED)
def register(
    user_data: UserCreate,
    background_tasks: BackgroundTasks,
    request: Request,
    db: Session = Depends(get_db),
):
    """Register a new user and email them a 6-digit verification code."""
    # Client metadata for observability/logs
    ip_address = request.client.host if request.client else "Unknown"
    user_agent = request.headers.get("user-agent", "Unknown")

    return services.register_user_workflow(
        db=db,
        user_data=user_data,
        background_tasks=background_tasks,
        ip_address=ip_address,
        user_agent=user_agent,
    )


@router.post("/verify-email", status_code=status.HTTP_200_OK)
def verify_email_by_code(payload: VerifyEmailRequest, db: Session = Depends(get_db)):
    """Endpoint for the verify-code form submission."""
    return services.verify_user_email_workflow(db=db, email=payload.email, otp=payload.otp)


@router.post("/resend-verification", status_code=status.HTTP_200_OK)
def resend_verification(
    payload: ResendVerificationRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """Send a fresh OTP to an unverified user (30s cooldown enforced server-side)."""
    return services.resend_verification_code_workflow(
        db=db, email=payload.email, background_tasks=background_tasks,
    )


@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user and return token pair."""
    access_token, refresh_token, role, has_profile = services.authenticate_user_workflow(db, credentials)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        role=role,
        has_profile=has_profile,
        token_type="bearer",
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh(request: RefreshRequest, db: Session = Depends(get_db)):
    """Refresh token pairs using valid, rotated refresh tokens."""
    access_token, refresh_token, role, has_profile = services.rotate_refresh_token_workflow(db, request)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        role=role,
        has_profile=has_profile,
    )


@router.post("/logout", response_model=MessageResponse)
def logout(request: RefreshRequest, db: Session = Depends(get_db)):
    """Logout by revoking the refresh token's session."""
    services.revoke_session_workflow(db, request)
    return MessageResponse(message="Successfully logged out")


@router.post("/password-reset/request", status_code=status.HTTP_200_OK)
def request_password_reset(
    payload: PasswordResetRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """Email a reset link. Always answers the same way, so it can't reveal which emails exist."""
    return services.request_password_reset_workflow(db, payload.email, background_tasks)


@router.post("/password-reset/verify", status_code=status.HTTP_200_OK)
def verify_reset_token_endpoint(payload: PasswordResetVerify, db: Session = Depends(get_db)):
    """
    Verify the reset token and change the password in one step.
    An invalid or expired token returns 400, so the user knows to request a new
    link. Tokens are 256-bit random values, so this doesn't help anyone guess one.
    """
    return services.change_password_workflow(db, payload.token, payload.new_password)
