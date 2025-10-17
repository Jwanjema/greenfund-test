import pytest


import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import create_db_and_tables, get_engine
from sqlmodel import Session
from app.models import User, Farm
from app.utils.security import get_password_hash


@pytest.fixture(scope="session")
def client():
	# Ensure DB tables exist for tests
	create_db_and_tables()
	return TestClient(app)


@pytest.fixture(scope="session")
def auth_headers(client):
	# Create a test user directly in the DB to avoid racing with API registration
	email = "testuser@example.com"
	password = "testpass123"
	engine = get_engine()
	from sqlmodel import select
	with Session(engine) as session:
		existing = session.exec(select(User).where(User.email == email)).first()
		if not existing:
			user = User(email=email, full_name="Test User", password=get_password_hash(password))
			session.add(user)
			session.commit()
		# Ensure a farm exists for this user so endpoints depending on farm_id work
		user = session.exec(select(User).where(User.email == email)).one()
		existing_farm = session.exec(select(Farm).where(Farm.user_id == user.id)).first()
		if not existing_farm:
			farm = Farm(name="Test Farm", region="Test Region, CA", latitude=0.0, longitude=0.0, size_hectares=10.0, user_id=user.id)
			session.add(farm)
			session.commit()

	# Login via API to get token
	resp = client.post("/api/token", data={"username": email, "password": password})
	token = resp.json().get("access_token")
	return {"Authorization": f"Bearer {token}"}
