from typing import TypeVar, List, Optional, Dict, Any
from fastapi import Query
from sqlmodel import Session, select, func, SQLModel
from math import ceil

from app.schemas import PaginatedResponse

T = TypeVar('T')


def paginate(
    db: Session,
    model: SQLModel,
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(10, ge=1, le=100, description="Items per page"),
    query_filter=None
) -> Dict[str, Any]:
    """
    Generic pagination function for SQLModel models
    
    Args:
        db: Database session
        model: SQLModel model class
        page: Page number (starts at 1)
        per_page: Number of items per page
        query_filter: Optional filter condition
        
    Returns:
        Dictionary with items and pagination metadata
    """
    # Calculate offset
    offset = (page - 1) * per_page
    
    # Create base query
    query = select(model)
    count_query = select(func.count()).select_from(model)
    
    # Apply filter if provided
    if query_filter is not None:
        query = query.where(query_filter)
        count_query = count_query.where(query_filter)
    
    # Get total count (handle different return shapes)
    count_result = db.exec(count_query)
    total_raw = None
    try:
        total_raw = count_result.one()
    except Exception:
        # fallback to first()
        total_raw = count_result.first()

    if total_raw is None:
        total = 0
    else:
        # total_raw may be a scalar or a tuple like (count,)
        try:
            total = int(total_raw)
        except Exception:
            total = int(total_raw[0])
    
    # Apply pagination
    query = query.offset(offset).limit(per_page)
    
    # Execute query
    items = db.exec(query).all()
    
    # Calculate total pages (0 if no items)
    total_pages = ceil(total / per_page) if total > 0 else 0

    # Return paginated response matching PaginatedResponse schema
    return {
        "items": items,
        "total": total,
        "page": page,
        "size": per_page,
        "pages": total_pages,
    }


def create_paginated_response(
    items: List[T],
    total: int,
    page: int,
    per_page: int
) -> PaginatedResponse:
    """
    Create a paginated response from items and pagination parameters
    
    Args:
        items: List of items
        total: Total number of items
        page: Current page number
        per_page: Number of items per page
        
    Returns:
        PaginatedResponse object
    """
    # Calculate total pages
    total_pages = ceil(total / per_page) if total > 0 else 1
    
    # Return PaginatedResponse matching schema fields
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        size=per_page,
        pages=total_pages,
    )