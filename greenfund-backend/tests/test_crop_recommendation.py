import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_crop_recommendation(client, auth_headers):
    response = client.get("/api/crop_recommendation?farm_id=1", headers=auth_headers)
    assert response.status_code in (200, 404)
    if response.status_code == 200:
        assert "recommended_crops" in response.json()