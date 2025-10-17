from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select

from app.database import get_session
from app.models import Farm, User
from app.schemas import FarmCreate, FarmRead, FarmUpdate, PaginatedResponse
from app.utils.pagination import paginate
from app.utils.security import get_current_active_user

router = APIRouter(prefix="/farms", tags=["farms"])


@router.post("", response_model=FarmRead, status_code=status.HTTP_201_CREATED)
def create_farm(
    farm_data: FarmCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Create a new farm
    """
    # Create farm with current user as owner
    db_farm = Farm(
        **farm_data.dict(),
        user_id=current_user.id
    )
    
    db.add(db_farm)
    db.commit()
    db.refresh(db_farm)
    
    return db_farm


@router.get("", response_model=PaginatedResponse[FarmRead])
def get_farms(
    name: Optional[str] = None,
    region: Optional[str] = None,
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(10, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get all farms with optional filtering
    """
    query_filter = None
    
    # Filter by name if provided
    if name:
        query_filter = Farm.name.contains(name)
    
    # Filter by region if provided
    if region:
        region_filter = Farm.region == region
        query_filter = region_filter if query_filter is None else query_filter & region_filter
    
    # Filter by user role
    if current_user.role != "admin":
        # Regular users can only see their own farms
        user_filter = Farm.user_id == current_user.id
        query_filter = user_filter if query_filter is None else query_filter & user_filter
    
    # Get paginated results
    result = paginate(db, Farm, page, per_page, query_filter)
    
    return result


@router.get("/{farm_id}", response_model=FarmRead)
def get_farm(
    farm_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get a specific farm by ID
    """
    farm = db.get(Farm, farm_id)
    
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )
    
    # Check if user has access to this farm
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return farm


@router.put("/{farm_id}", response_model=FarmRead)
def update_farm(
    farm_id: int,
    farm_data: FarmUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Update a farm
    """
    farm = db.get(Farm, farm_id)
    
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )
    
    # Check if user has access to update this farm
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Update farm data
    farm_data_dict = farm_data.dict(exclude_unset=True)
    for key, value in farm_data_dict.items():
        setattr(farm, key, value)
    
    db.add(farm)
    db.commit()
    db.refresh(farm)
    
    return farm


@router.delete("/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(
    farm_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Delete a farm
    """
    farm = db.get(Farm, farm_id)
    
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )
    
    # Check if user has access to delete this farm
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    db.delete(farm)
    db.commit()