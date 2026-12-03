import io
import uuid
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest
from fastapi import UploadFile
from fastapi.testclient import TestClient
from sqlalchemy.dialects import postgresql

from app.core.config import settings
from app.core.security import create_access_token
from app.db.database import get_db
from app.main import app
from app.models import User, NoticeDocument
from app.services.storage import StorageService


class _FakeResult:
    def __init__(self, value):
        self._value = value

    def scalar_one_or_none(self):
        return self._value


class _InMemoryAsyncSession:
    def __init__(self):
        self.users_by_email: dict[str, User] = {}
        self.documents: dict[uuid.UUID, NoticeDocument] = {}

    async def execute(self, stmt):
        compiled = stmt.compile(dialect=postgresql.dialect())
        param = next(iter(compiled.params.values()), None)
        if isinstance(param, str) and "@" in param:
            return _FakeResult(self.users_by_email.get(param))
        if isinstance(param, uuid.UUID):
            return _FakeResult(self.documents.get(param))
        return _FakeResult(None)

    def add(self, obj):
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        if isinstance(obj, User):
            if obj.id is None:
                obj.id = uuid.uuid4()
            self.users_by_email[obj.email] = obj
        elif isinstance(obj, NoticeDocument):
            if obj.id is None:
                obj.id = uuid.uuid4()
            if obj.created_at is None:
                obj.created_at = now
            if obj.updated_at is None:
                obj.updated_at = now
            self.documents[obj.id] = obj

    async def commit(self):
        return None

    async def refresh(self, obj):
        return None


@pytest.fixture()
def client_and_db():
    fake_db = _InMemoryAsyncSession()

    async def _override_get_db():
        yield fake_db

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as client:
        yield client, fake_db
    app.dependency_overrides.clear()


def _auth_headers(client: TestClient, role: str = "CR", email: str = "cr.zahin@iut-dhaka.edu") -> dict[str, str]:
    resp = client.post(
        f"{settings.API_V1_STR}/auth/dev-login",
        params={"email": email, "role": role},
    )
    assert resp.status_code == 200
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_storage_local_fallback_and_s3_mode(tmp_path, monkeypatch):
    monkeypatch.setattr("app.services.storage.UPLOAD_DIR", tmp_path)
    storage = StorageService()
    storage.provider = "local"

    upload = UploadFile(
        filename="notice.pdf",
        file=io.BytesIO(b"%PDF-1.4 sample content"),
    )
    url = await storage.save_file(upload)
    saved_name = url.rsplit("/", 1)[-1]
    assert (tmp_path / saved_name).read_bytes() == b"%PDF-1.4 sample content"

    # Test S3/R2 branch with mocked boto3 client
    monkeypatch.setattr(settings, "S3_ACCESS_KEY_ID", "test-key")
    monkeypatch.setattr(settings, "S3_SECRET_ACCESS_KEY", "test-secret")
    storage.provider = "r2"
    mock_s3 = MagicMock()
    with patch.object(storage, "_get_s3_client", return_value=mock_s3):
        s3_url = await storage.save_file(
            UploadFile(filename="scan.png", file=io.BytesIO(b"png-bytes"))
        )
    assert s3_url.startswith(settings.S3_PUBLIC_URL_PREFIX.rstrip("/"))
    mock_s3.upload_fileobj.assert_called_once()


def test_process_preview_native_pdf(client_and_db, tmp_path, monkeypatch):
    client, _ = client_and_db
    monkeypatch.setattr("app.services.storage.UPLOAD_DIR", tmp_path)
    headers = _auth_headers(client, role="CR")

    sample_pdf = Path("tests/data/sample_notices/digital/notice_01_fee_payment.pdf")
    assert sample_pdf.exists()

    with sample_pdf.open("rb") as f:
        resp = client.post(
            f"{settings.API_V1_STR}/documents/process-preview",
            headers=headers,
            files={"file": ("notice_01_fee_payment.pdf", f, "application/pdf")},
        )

    assert resp.status_code == 200
    body = resp.json()
    assert body["ocrEngineUsed"] == "PyMuPDF"
    assert len(body["extractedText"]) > 50
    assert body["fileUrl"].endswith(".pdf")
    assert body["category"]


def test_process_preview_validation_and_rbac(client_and_db):
    client, _ = client_and_db
    cr_headers = _auth_headers(client, role="CR")
    student_headers = _auth_headers(client, role="STUDENT", email="student@iut-dhaka.edu")

    # STUDENT cannot upload
    resp_forbidden = client.post(
        f"{settings.API_V1_STR}/documents/process-preview",
        headers=student_headers,
        files={"file": ("notice.pdf", b"%PDF-1.4 data", "application/pdf")},
    )
    assert resp_forbidden.status_code == 403

    # Empty file rejected
    resp_empty = client.post(
        f"{settings.API_V1_STR}/documents/process-preview",
        headers=cr_headers,
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )
    assert resp_empty.status_code == 400

    # Unsupported extension/MIME rejected
    resp_bad_type = client.post(
        f"{settings.API_V1_STR}/documents/process-preview",
        headers=cr_headers,
        files={"file": ("notes.txt", b"plain text", "text/plain")},
    )
    assert resp_bad_type.status_code == 400


def test_confirm_document_persists_approved_and_pending(client_and_db):
    client, fake_db = client_and_db
    headers = _auth_headers(client, role="CR")

    payload = {
        "title": "Winter 2026 Registration",
        "category": "Academic",
        "sub_category": "Course Registration",
        "department": "CSE",
        "published_date": "2026-11-20T00:00:00Z",
        "status": "APPROVED",
        "source_type": "MANUAL_UPLOAD",
        "file_url": "http://localhost:8000/uploads/sample.pdf",
        "extracted_text": "Registration deadline is Dec 5.",
        "confidence_score": 0.94,
        "notice_metadata": {"deadlines": []},
    }
    resp = client.post(
        f"{settings.API_V1_STR}/documents/confirm",
        headers=headers,
        json=payload,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "APPROVED"
    assert data["uploader_id"] is not None
    assert data["verified_by"] == data["uploader_id"]
    assert uuid.UUID(data["id"]) in fake_db.documents

    # Pending review should not set verified_by
    payload["status"] = "PENDING_REVIEW"
    pending_resp = client.post(
        f"{settings.API_V1_STR}/documents/confirm",
        headers=headers,
        json=payload,
    )
    assert pending_resp.status_code == 200
    assert pending_resp.json()["verified_by"] is None
