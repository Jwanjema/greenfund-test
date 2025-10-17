import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_environmental_impact():
    response = client.get("/environmental/impact?farm_id=1")
    assert response.status_code == 200
    assert "carbon_footprint" in response.json()