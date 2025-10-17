import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_soil_health():
    response = client.get("/api/soil_health/metrics?farm_id=1")
    assert response.status_code == 200
    assert "soil_quality" in response.json()