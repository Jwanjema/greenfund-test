import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_weather():
    response = client.get("/api/weather/current?location=London")
    assert response.status_code == 200
    assert "temperature" in response.json()