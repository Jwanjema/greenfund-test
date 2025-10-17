import pytest
from typing import Optional
from sqlmodel import SQLModel, Session, create_engine, Field
from app.utils.pagination import paginate


class TestItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    value: int

def test_paginate_basic():
    # Create in-memory database
    engine = create_engine("sqlite:///:memory:")
    SQLModel.metadata.create_all(engine)
    
    with Session(engine) as session:
        # Create test items
        for i in range(1, 21):
            session.add(TestItem(id=i, value=i))
        session.commit()
        
        # Test pagination
        result = paginate(session, TestItem, page=1, per_page=5)
        
        assert len(result["items"]) == 5
        assert result["total"] == 20
        assert result["page"] == 1
        assert result["size"] == 5  # Note: using size instead of page_size
        assert result["pages"] == 4  # 20 items / 5 per page = 4 pages
