import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_activities(client, auth_headers):
    response = client.get("/api/activities/", headers=auth_headers)
    assert response.status_code == 200
