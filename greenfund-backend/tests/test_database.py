import pytest
from app.database import get_session

def test_get_session():
    db = next(get_session())
    assert db is not None
