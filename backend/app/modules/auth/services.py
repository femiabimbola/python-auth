# app/modules/auth/services.py
import logging
import secrets
import uuid

from datetime import datetime, timezone, timedelta
from fastapi import BackgroundTasks
from sqlalchemy import func, select, update, delete
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import (
    BadRequestException,
    ConflictException,
    ForbiddenException,
    InternalServerException,
    NotFoundException,
    TooManyRequestsException,
    UnauthorizedException,
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token,
)
from app.modules.users.models import User, UserRole
from app.modules.auth.models import RefreshToken, EmailVerificationCode, PasswordResetToken  
from app.modules.auth.schemas import UserLogin, RefreshRequest, RegistrationResponse
from app.modules.users.schemas import UserCreate
from app.services.email import send_verification_email, send_password_reset_email
from app.core.database import SessionLocal

logger = logging.getLogger(__name__)

def _utcnow() -> datetime:
    return datetime.now(timezone.utc)

def _ensure_aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)

def register_user_workflow(
    db: Session, 
    user_data: UserCreate,
    ip_address: str, 
    user_agent: str,
    background_tasks: BackgroundTasks,
) -> RegistrationResponse:
    
    """
    Registers a new user and generates a 6-digit numeric OTP.
    """

    verification_code = f"{secrets.randbelow(1_000_000):06d}"
    user_uuid = str(uuid.uuid4())

    try:
        # 1. Build and add the user
        new_user = User(
            id=user_uuid,
            email=user_data.email,
            hashed_password=hash_password(user_data.password),
            first_name=user_data.first_name,    
            last_name=user_data.last_name,
            role=UserRole(user_data.account_type),   
            is_verified=False,
            is_active=False,
        )
        db.add(new_user)

        # 2. FORCE SQLAlchemy to send the user insert to the DB right now.
        db.flush()

        # 3. Store the 6-digit code using the NEW model and column name
        verification_record = EmailVerificationCode(
            user_id=user_uuid,
            code=verification_code,  # Changed from 'token' to 'code'
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=15),
        )
        db.add(verification_record)

        # 4. Commit everything cleanly
        db.commit()
        db.refresh(new_user)
        
        logger.info(f"User account created successfully: {new_user.email}")

    except IntegrityError as exc:
        db.rollback()
        logger.warning(f"Registration conflict for: {user_data.email}. Details: {exc}")
        raise ConflictException("An account with this email already exists")

    except Exception:
        db.rollback()
        logger.exception("Unexpected error during registration workflow.")
        raise InternalServerException("Unable to complete registration.")

    # 5. Background email delivery with the 6-digit code
    full_name = f"{new_user.first_name} {new_user.last_name}"
    background_tasks.add_task(
        send_verification_email, 
        email=user_data.email,
        full_name=full_name, 
        verification_code=verification_code,
    )

    return RegistrationResponse(
        message="Registration successful. Please check your email for your 6-digit verification code.",
        requires_verification=True,
    )



def resend_verification_code_workflow(
    db: Session, email: str, background_tasks: BackgroundTasks,
) -> dict:
    
    RESEND_COOLDOWN_SECONDS = 30
    OTP_EXPIRY_MINUTES = 15

    user = db.execute(select(User).where(User.email == email)).scalar_one_or_none()
    if not user:
        # Don't reveal whether the email exists — same response shape as success
        return {"message": "If an unverified account exists for this email, a new code has been sent."}

    if user.is_verified:
        raise BadRequestException("This account is already verified. Please log in.")

    # --- Server-side cooldown (mirrors the frontend's 30s timer) ---
    latest = db.execute(
        select(EmailVerificationCode)
        .where(EmailVerificationCode.user_id == user.id)
        .order_by(EmailVerificationCode.created_at.desc())
        .limit(1)
    ).scalar_one_or_none()
    if latest is not None:
        elapsed = (_utcnow() - _ensure_aware(latest.created_at)).total_seconds()
        remaining = RESEND_COOLDOWN_SECONDS - int(elapsed)
        if remaining > 0:
            raise TooManyRequestsException(
                f"Please wait {remaining} seconds before requesting a new code.",
                retry_after=remaining,
            )

    # Invalidate previous codes so only the newest one works (keeps audit trail via used_at)
    db.execute(
        update(EmailVerificationCode)
        .where(
            EmailVerificationCode.user_id == user.id,
            EmailVerificationCode.used_at.is_(None),
        )
        .values(used_at=_utcnow())
    )

    new_code = f"{secrets.randbelow(1_000_000):06d}"
    db.add(EmailVerificationCode(
        user_id=user.id,
        code=new_code,
        expires_at=_utcnow() + timedelta(minutes=OTP_EXPIRY_MINUTES),
    ))
    db.commit()

    full_name = f"{user.first_name} {user.last_name}"
    background_tasks.add_task(
        send_verification_email,
        email=user.email,
        full_name=full_name,
        verification_code=new_code,
    )

    logger.info(f"Verification code resent to: {user.email}")
    return {"message": "A new verification code has been sent to your email."}


MAX_OTP_ATTEMPTS = 5


def verify_user_email_workflow(db: Session, email: str, otp: str) -> dict:
    """
    Validates the OTP for the given account, activates the user, and marks the code as used.

    The code is only ever compared against the newest unused code of the account
    it was sent to, and each code is locked after MAX_OTP_ATTEMPTS wrong guesses.
    """
    # 1. Find the account. An unknown email gets the same answer as a wrong code,
    #    so this endpoint can't be used to discover which emails are registered.
    user = db.execute(select(User).where(User.email == email)).scalar_one_or_none()
    if not user:
        raise BadRequestException("Invalid verification code.")

    # 2. Already verified? Fast-track
    if user.is_verified and user.is_active:
        return {"message": "Your account is already verified and active. Please log in."}

    # 3. The newest code that hasn't been used or replaced by a resend
    code_record = db.execute(
        select(EmailVerificationCode)
        .where(
            EmailVerificationCode.user_id == user.id,
            EmailVerificationCode.used_at.is_(None),
        )
        .order_by(EmailVerificationCode.created_at.desc())
        .limit(1)
    ).scalar_one_or_none()
    if not code_record:
        raise BadRequestException("This code is no longer valid. Please request a new one.")

    # 4. Check expiry
    if _utcnow() > _ensure_aware(code_record.expires_at):
        raise BadRequestException("Verification code has expired. Please request a new one.")

    # 5. Locked after too many wrong guesses
    too_many_attempts = "Too many incorrect attempts. Please request a new code."
    if code_record.failed_attempts >= MAX_OTP_ATTEMPTS:
        raise TooManyRequestsException(too_many_attempts)

    # 6. Compare in constant time; count a wrong guess atomically
    if not secrets.compare_digest(code_record.code, otp):
        db.execute(
            update(EmailVerificationCode)
            .where(EmailVerificationCode.id == code_record.id)
            .values(failed_attempts=EmailVerificationCode.failed_attempts + 1)
        )
        db.commit()
        db.refresh(code_record)

        remaining = MAX_OTP_ATTEMPTS - code_record.failed_attempts
        logger.warning(f"Wrong verification code for user_id: {user.id} ({remaining} attempts left)")
        if remaining <= 0:
            raise TooManyRequestsException(too_many_attempts)
        raise BadRequestException(
            f"Incorrect code. You have {remaining} "
            f"attempt{'s' if remaining != 1 else ''} left."
        )

    # 7. Activate the account and mark the code as used
    try:
        user.is_verified = True
        user.is_active = True
        code_record.used_at = _utcnow()

        db.commit()
        logger.info(f"User email verified and activated for user_id: {user.id}")
    except Exception:
        db.rollback()
        logger.exception("Unexpected database error during email verification")
        raise InternalServerException("Unable to complete email verification due to a server error.")

    return {"message": "Email verified successfully! Your account is active and you can now log in."}

def get_user_profile_status(user: User) -> bool:
    """
    Returns whether the user has completed the required profile
    based on their role.
    """
    if user.is_job_seeker:
        return user.job_seeker_profile is not None

    if user.is_employer:
        return user.employer_profile is not None

    if user.is_admin or user.is_superadmin:
        return True

    return False



def authenticate_user_workflow(db: Session, credentials: UserLogin) -> tuple[str, str, str, bool]:
    """Verifies profile status and issues fresh credentials."""
    user = db.execute(
        select(User).where(User.email == credentials.email)
    ).scalar_one_or_none()

    if not user or not verify_password(credentials.password, user.hashed_password):
        raise UnauthorizedException("Invalid email or password")

    # Check verification BEFORE active status: new accounts stay inactive until
    # the email is verified, so the other order would call them "deactivated".
    # Both checks come after the password, so they reveal nothing to strangers.
    if not user.is_verified:
        raise ForbiddenException("Email is not verified. Please enter the code we emailed you or request a new one.")

    if not user.is_active:
        raise ForbiddenException("Account is deactivated")

    has_profile = get_user_profile_status(user)

    access_token = create_access_token(user.id)
    refresh_token_str, jti, expires_at = create_refresh_token(user.id)

    db_refresh_token = RefreshToken(
        token_jti=jti, user_id=user.id, expires_at=expires_at
    )
    db.add(db_refresh_token)
    db.commit()

    return access_token, refresh_token_str, user.role.value, has_profile


def delete_expired_refresh_tokens(db: Session, user_id: str = None) -> int:
    """Removes expired refresh tokens from the database. """
    query = delete(RefreshToken).where(RefreshToken.expires_at < func.now())
    
    if user_id:
        query = query.where(RefreshToken.user_id == user_id)
        
    result = db.execute(query)
    db.commit()
    return result.rowcount


def rotate_refresh_token_workflow(
    db: Session, request: RefreshRequest,
) -> tuple[str, str, str, bool]:
    """
    Validates refresh token, rotates it, and issues a fresh access/refresh token pair.
    """
    # Verify refresh token
    payload = verify_token(
        request.refresh_token,
        expected_type="refresh",
    )

    if payload is None:
        raise UnauthorizedException("Invalid or expired refresh token")

    jti = payload.get("jti")
    user_id = payload.get("sub")

    if not jti or not user_id:
        raise UnauthorizedException("Invalid token payload")

    # Find stored refresh token
    db_token = db.execute(
        select(RefreshToken).where(
            RefreshToken.token_jti == jti,
            RefreshToken.user_id == user_id,
        )
    ).scalar_one_or_none()

    if db_token is None:
        raise UnauthorizedException("Refresh token not found")

    # Detect refresh token reuse
    if db_token.is_revoked:
        db.execute(
            update(RefreshToken)
            .where(RefreshToken.user_id == user_id)
            .values(is_revoked=True)
        )
        db.commit()

        raise UnauthorizedException("Token reuse detected. All sessions have been revoked.")

    # Load the user
    user = db.get(User, user_id)

    if user is None:
        raise NotFoundException("User not found")

    # Determine profile completion
    has_profile = get_user_profile_status(user)  

    # Revoke current refresh token
    db_token.is_revoked = True

    # Generate new token pair
    new_access_token = create_access_token(user_id)

    (
        new_refresh_token,
        new_jti,
        new_expiry,
    ) = create_refresh_token(user_id)

    # Remove expired refresh tokens
    delete_expired_refresh_tokens(
        db,
        user_id=user_id,
    )

    # Store the new refresh token
    db.add(
        RefreshToken(
            token_jti=new_jti,
            user_id=user_id,
            expires_at=new_expiry,
        )
    )

    db.commit()

    return (
        new_access_token,
        new_refresh_token,
        user.role.value,
        has_profile,
    )

def revoke_session_workflow(db: Session, request: RefreshRequest) -> None:
    """Safely tears down a session track on logout."""
    payload = verify_token(request.refresh_token, expected_type="refresh")
    if payload:
        jti = payload.get("jti")
        if jti:
            db_token = db.execute(
                select(RefreshToken).where(RefreshToken.token_jti == jti)
            ).scalar_one_or_none()
            if db_token:
                db_token.is_revoked = True
                db.commit()


def request_password_reset_workflow(db: Session, email: str, background_tasks: BackgroundTasks) -> dict:

    email_normalized = email.strip().lower()
    user = db.execute(select(User).where(User.email == email_normalized)).scalar_one_or_none()

    if not user:
        logger.warning(f"Password reset requested for non-existent email: {email_normalized}")
        return {"message": "If that email exists in our system, we have sent a reset link."}

    recent = db.execute(
        select(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.created_at > datetime.now(timezone.utc) - timedelta(minutes=5)
        )
    ).scalar_one_or_none()

    if recent:
        logger.info(f"Rate-limited password reset for user_id: {user.id}")
        return {"message": "If that email exists in our system, we have sent a reset link."}

    
    db.execute(
        delete(PasswordResetToken).where(PasswordResetToken.user_id == user.id)
    )

    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=30)

    new_token = PasswordResetToken(
        token=token,
        user_id=user.id,
        expires_at=expires_at,
    )

    db.add(new_token)
    
    try:
        db.commit()
    except Exception:
        db.rollback()
        logger.exception(f"Failed to create reset token for: {email_normalized}")
        raise  # Route catches this and returns 500

    full_name = f"{user.first_name} {user.last_name}"
    background_tasks.add_task(
        send_password_reset_email, email=user.email, full_name=full_name,
        reset_token=token
    )

    logger.info(f"Password reset token created for user_id: {user.id}")

    return {"message": "If that email exists in our system, we have sent a reset link."}


def verify_reset_token(db: Session, token: str) -> User:
    """Verify token is valid and not expired. Returns user or raises exception."""
    
    token_record = db.execute(
        select(PasswordResetToken).where(PasswordResetToken.token == token)
    ).scalar_one_or_none()

    if not token_record:
        raise BadRequestException("This reset link is invalid or has expired. Please request a new one.")

    if _ensure_aware(token_record.expires_at) < _utcnow():
        # Clean up expired token
        db.execute(delete(PasswordResetToken).where(PasswordResetToken.id == token_record.id))
        db.commit()
        raise BadRequestException("This reset link is invalid or has expired. Please request a new one.")

    # Load user
    user = db.execute(
        select(User).where(User.id == token_record.user_id)
    ).scalar_one_or_none()

    if not user:
        raise BadRequestException("This reset link is invalid or has expired. Please request a new one.")
    return user


def change_password_workflow(db: Session, token: str, new_password: str) -> dict:
    """Verify token and update password."""
    user = verify_reset_token(db, token)

    # Hash new password
    hashed_password = hash_password(new_password)

    # Update user password
    user.hashed_password = hashed_password
    user.updated_at = datetime.now(timezone.utc)

    # Delete ALL reset tokens for this user (security: invalidate all tokens)
    db.execute(delete(PasswordResetToken).where(PasswordResetToken.user_id == user.id))

    db.commit()

    logger.info(f"Password reset completed for user_id: {user.id}")

    return {"message": "Password has been reset successfully"}


def run_daily_cleanup():
    """Independent database worker for cleaning up expired tokens.
    Designed to be called by the background scheduler.
    """
    db = SessionLocal()
    try:
        print("[Cron Job] Starting expired token cleanup...")
        # delete_expired_refresh_tokens is already in this file
        deleted_count = delete_expired_refresh_tokens(db) 
        print(f"[Cron Job] Successfully purged {deleted_count} expired refresh tokens.")
    except Exception as e:
        print(f"[Cron Job Error] Failed to purge tokens: {e}")
    finally:
        db.close()