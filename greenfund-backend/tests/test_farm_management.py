import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_farm_details():
    response = client.get("/farm_management/details?farm_id=1")
    assert response.status_code == 200
    assert "farm_name" in response.json()