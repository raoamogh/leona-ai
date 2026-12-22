import os

import pytest
from fastapi.testclient import TestClient

os.environ["INTERNAL_API_KEY"] = "test-key-" + "x" * 64

from app.main import app  # noqa: E402


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def internal_headers():
    return {
        "X-Internal-Key": os.environ["INTERNAL_API_KEY"],
    }
