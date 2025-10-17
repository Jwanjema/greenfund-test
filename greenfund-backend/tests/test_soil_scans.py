import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_soil_scans():
    response = client.get("/api/soil_scans/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
