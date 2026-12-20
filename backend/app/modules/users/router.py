# app/modules/users/router.py
from fastapi import APIRouter, Depends, status, HTTPException
from pathlib import Path
import uuid

from app.core.dependencies import get_current_user, get_current_active_verified_user  
from sqlalchemy.orm import Session
from app.modules.users import services 
from app.core.exceptions import NotFoundException
from app.core.database import get_db

from app.modules.users.models import User, UploadCompleteRequest           
from app.modules.users.dependencies import require_job_seeker, require_admin, MAX_IMAGE_SIZE, MAX_RESUME_SIZE, ALLOWED_IMAGE_TYPES, ALLOWED_RESUME_TYPES
from app.modules.users.schemas import UserResponse, JobSeekerProfileResponse, JobSeekerProfileCreate, UploadRequest
from app.modules.users.services import create_job_seeker_profile, get_job_seeker_profile_by_user_id 
from app.core.storage import (s3_client, NEON_STORAGE_BUCKET)

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
def read_current_user(
    current_user: User = Depends(get_current_active_verified_user),
):
    """
    Requires valid access token + verified email.
    """
    return current_user


# Alternative: unverified users can still see basic info
@router.get("/me/status", response_model=UserResponse)
def read_user_status(
    current_user: User = Depends(get_current_user),
):
    """
    Get current user info even if unverified.
    Useful for "check your email" page or resend verification.
    """
    return current_user


@router.post("/job-seeker/profile", response_model=JobSeekerProfileResponse,
    status_code=status.HTTP_201_CREATED, summary="Create job seeker profile",
    description="Create a new job seeker profile for the authenticated user. Only available to users with JOB_SEEKER role.")
def create_job_seeker_profile(
    profile_data: JobSeekerProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker)
):
    """Create a job seeker profile for the current user."""
    return services.create_job_seeker_profile(
        db=db,
        user_id=current_user.id,
        profile_data=profile_data
    )


@router.get("/job-seeker/profile",response_model=JobSeekerProfileResponse,
    summary="Get my job seeker profile",  status_code=status.HTTP_200_OK,
    description="Retrieve the authenticated user's job seeker profile."
)
def get_my_job_seeker_profile(
    db: Session = Depends(get_db), current_user: User = Depends(require_job_seeker)
):
    """Get the current user's job seeker profile."""
    profile = services.get_job_seeker_profile_by_user_id(db=db, user_id=current_user.id)
    if not profile:
        raise NotFoundException("Job seeker profile not found")
    return profile


@router.post("/job-seeker/upload-url")
def create_job_seeker_upload_url(
    data: UploadRequest, current_user: User = Depends(require_job_seeker),
):
    content_type = data.content_type.lower().strip()

    extension = Path(data.file_name).suffix.lower()

    if extension == ".pdf":
        folder = "resumes"
        allowed_types = ALLOWED_RESUME_TYPES
        max_size = MAX_RESUME_SIZE

    elif extension in {".jpg", ".jpeg", ".png", ".webp"}:
        folder = "profile-images"
        allowed_types = ALLOWED_IMAGE_TYPES
        max_size = MAX_IMAGE_SIZE

    else:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file extension",
        )

    if content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file content type",
        )

    if data.file_size > max_size:
        raise HTTPException(
            status_code=400,
            detail="File exceeds the maximum allowed size",
        )

    if extension not in allowed_types[content_type]:
        raise HTTPException(
            status_code=400,
            detail="File extension does not match content type",
        )

    object_key = (
        f"{folder}/{current_user.id}/"
        f"{uuid.uuid4().hex}{extension}"
    )

    try:
        upload_url = s3_client.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": NEON_STORAGE_BUCKET,
                "Key": object_key,
                "ContentType": content_type,
            },
            ExpiresIn=300,
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not generate upload URL",
        )

    return {
        "upload_url": upload_url,
        "object_key": object_key,
        "content_type": content_type,
    }


@router.post("/job-seeker/upload-complete")
def complete_job_seeker_upload(
    data: UploadCompleteRequest,
    current_user: User = Depends(require_job_seeker),
):
    allowed_prefixes = (
        f"resumes/{current_user.id}/",
        f"profile-images/{current_user.id}/",
    )

    if not data.object_key.startswith(allowed_prefixes):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this file",
        )

    try:
        result = s3_client.head_object(
            Bucket=NEON_STORAGE_BUCKET,
            Key=data.object_key,
        )

    except Exception:
        raise HTTPException(
            status_code=404,
            detail="Uploaded file not found",
        )

    content_type = result.get("ContentType", "")
    file_size = result.get("ContentLength", 0)

    if data.object_key.startswith(
        f"resumes/{current_user.id}/"
    ):
        if content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Resume must be a PDF",
            )

        if file_size > MAX_RESUME_SIZE:
            raise HTTPException(
                status_code=400,
                detail="Resume exceeds maximum size",
            )

    elif data.object_key.startswith(
        f"profile-images/{current_user.id}/"
    ):
        if content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Invalid profile image type",
            )

        if file_size > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="Profile image exceeds maximum size",
            )

    return {
        "success": True,
        "object_key": data.object_key,
        "content_type": content_type,
        "file_size": file_size,
    }