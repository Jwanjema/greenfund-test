import pytest
from app.scripts.seed import seed_database

def test_seed_database():
    result = seed_database()
    assert result is None
