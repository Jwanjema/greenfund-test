import pytest
from app.utils.security import get_password_hash, verify_password

def test_hash_and_verify_password():
    password = "secure123"
    hashed = get_password_hash(password)
    assert hashed != password
    assert verify_password(password, hashed)
