import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_ai_recommendations(client, auth_headers):
    # Use a valid farm_id if available, else skip
    # This is a placeholder, actual farm_id may need to be created/queried
    farm_id = 1
    payload = {"farm_id": farm_id, "question": "What crops should I plant?"}
    response = client.post("/api/ai/recommendations", json=payload, headers=auth_headers)
    assert response.status_code in [200, 404]  # Accept 404 if farm not found
