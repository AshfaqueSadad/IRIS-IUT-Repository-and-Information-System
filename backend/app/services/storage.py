import os
import shutil
import uuid
from pathlib import Path
from typing import Optional
from fastapi import UploadFile
from app.core.config import settings

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class StorageService:
    def __init__(self):
        self.provider = settings.STORAGE_PROVIDER.lower()

    def _use_local_fallback(self) -> bool:
        return (
            self.provider == "local"
            or not settings.S3_ACCESS_KEY_ID
            or not settings.S3_SECRET_ACCESS_KEY
        )

    def _build_public_url(self, filename: str) -> str:
        prefix = settings.S3_PUBLIC_URL_PREFIX.rstrip("/")
        return f"{prefix}/{filename}"

    def _get_s3_client(self):
        import boto3

        client_kwargs = {
            "aws_access_key_id": settings.S3_ACCESS_KEY_ID,
            "aws_secret_access_key": settings.S3_SECRET_ACCESS_KEY,
        }
        if settings.S3_ENDPOINT_URL:
            client_kwargs["endpoint_url"] = settings.S3_ENDPOINT_URL
        return boto3.client("s3", **client_kwargs)

    async def save_file(self, file: UploadFile) -> str:
        original_name = file.filename or "upload.bin"
        ext = os.path.splitext(original_name)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}{ext}"

        file.file.seek(0)
        if self._use_local_fallback():
            UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
            file_path = UPLOAD_DIR / unique_filename
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            file.file.seek(0)
            return self._build_public_url(unique_filename)

        s3 = self._get_s3_client()
        content_type: Optional[str] = file.content_type or "application/octet-stream"
        s3.upload_fileobj(
            file.file,
            settings.S3_BUCKET_NAME,
            unique_filename,
            ExtraArgs={"ContentType": content_type},
        )
        file.file.seek(0)
        return self._build_public_url(unique_filename)


storage_service = StorageService()
