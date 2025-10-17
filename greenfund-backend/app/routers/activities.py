from typing import Any, List, Optional
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select

from app.database import get_session
from app.models import Activity, Farm, User
from app.schemas import ActivityCreate, ActivityRead, ActivityUpdate, PaginatedResponse
from app.utils.pagination import paginate
from app.utils.security import get_current_active_user
from app.services.ai_service import AIService

router = APIRouter(prefix="/activities", tags=["activities"])


@router.post("", response_model=ActivityRead, status_code=status.HTTP_201_CREATED)
def create_activity(
    activity_data: ActivityCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Create a new farm activity
    """
    # Check if farm exists and user has access
    farm = db.get(Farm, activity_data.farm_id)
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
    
    # Calculate emissions if not provided
    emission_kg = activity_data.emission_kg
    if emission_kg is None and activity_data.activity_type:
        # Prepare parameters for emission calculation
        parameters = {
            "amount": activity_data.amount,
            "area": activity_data.area_hectares,
            "country": farm.region.split(",")[0] if "," in farm.region else "US",
            "state": farm.region.split(",")[1].strip() if "," in farm.region else "CA"
        }
        
        # Calculate emissions using AI service
        emission_kg = AIService.calculate_carbon_footprint(
            activity_data.activity_type,
            parameters
        )
    
    # Create activity with calculated emissions
    db_activity = Activity(
        **activity_data.dict(),
        emission_kg=emission_kg
    )
    
    db.add(db_activity)
    db.commit()
    db.refresh(db_activity)
    
    return db_activity


@router.get("", response_model=PaginatedResponse[ActivityRead])
def get_activities(
    farm_id: Optional[int] = None,
    activity_type: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(10, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get all activities with optional filtering
    """
    query_filter = None
    
    # Filter by farm_id if provided
    if farm_id:
        # Check if user has access to this farm
        farm = db.get(Farm, farm_id)
        if not farm:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Farm not found"
            )
        
        if current_user.role != "admin" and farm.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        
        query_filter = Activity.farm_id == farm_id
    else:
        # If no farm_id provided, only show activities for farms the user has access to
        if current_user.role != "admin":
            # Get all farms owned by the user
            user_farms = db.exec(select(Farm).where(Farm.user_id == current_user.id)).all()
            farm_ids = [farm.id for farm in user_farms]
            
            if farm_ids:
                query_filter = Activity.farm_id.in_(farm_ids)
            else:
                # If user has no farms, return empty result in PaginatedResponse shape
                return {"items": [], "total": 0, "page": page, "size": per_page, "pages": 0}
    
    # Filter by activity_type if provided
    if activity_type:
        type_filter = Activity.activity_type == activity_type
        query_filter = type_filter if query_filter is None else query_filter & type_filter
    
    # Filter by date range if provided
    if start_date:
        date_filter = Activity.date_performed >= start_date
        query_filter = date_filter if query_filter is None else query_filter & date_filter
    
    if end_date:
        date_filter = Activity.date_performed <= end_date
        query_filter = date_filter if query_filter is None else query_filter & date_filter
    
    # Get paginated results
    result = paginate(db, Activity, page, per_page, query_filter)
    
    return result


@router.get("/{activity_id}", response_model=ActivityRead)
def get_activity(
    activity_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get a specific activity by ID
    """
    activity = db.get(Activity, activity_id)
    
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found"
        )
    
    # Check if user has access to the farm this activity belongs to
    farm = db.get(Farm, activity.farm_id)
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return activity


@router.put("/{activity_id}", response_model=ActivityRead)
def update_activity(
    activity_id: int,
    activity_data: ActivityUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Update an activity
    """
    activity = db.get(Activity, activity_id)
    
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found"
        )
    
    # Check if user has access to the farm this activity belongs to
    farm = db.get(Farm, activity.farm_id)
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Update activity data
    activity_data_dict = activity_data.dict(exclude_unset=True)
    
    # Recalculate emissions if activity type changed
    if "activity_type" in activity_data_dict and activity_data_dict["activity_type"] != activity.activity_type:
        # Prepare parameters for emission calculation
        parameters = {
            "amount": activity_data_dict.get("amount", activity.amount),
            "area": activity_data_dict.get("area_hectares", activity.area_hectares),
            "country": farm.region.split(",")[0] if "," in farm.region else "US",
            "state": farm.region.split(",")[1].strip() if "," in farm.region else "CA"
        }
        
        # Calculate emissions using AI service
        activity_data_dict["emission_kg"] = AIService.calculate_carbon_footprint(
            activity_data_dict["activity_type"],
            parameters
        )
    
    for key, value in activity_data_dict.items():
        setattr(activity, key, value)
    
    db.add(activity)
    db.commit()
    db.refresh(activity)
    
    return activity


@router.delete("/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_activity(
    activity_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Delete an activity
    """
    activity = db.get(Activity, activity_id)
    
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found"
        )
    
    # Check if user has access to the farm this activity belongs to
    farm = db.get(Farm, activity.farm_id)
    if current_user.role != "admin" and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    db.delete(activity)
    db.commit()