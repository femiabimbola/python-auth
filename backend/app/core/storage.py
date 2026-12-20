# backend/app/core/storage.py

import boto3
from botocore.config import Config

from app.core.config import settings


s3_client = boto3.client(
    "s3",
    endpoint_url=settings.AWS_ENDPOINT_URL_S3,
    region_name=settings.AWS_REGION,
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    config=Config(
        signature_version="s3v4",
        s3={"addressing_style": "path"},
    ),
)

NEON_STORAGE_BUCKET = settings.NEON_STORAGE_BUCKET