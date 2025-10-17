from typing import Any, List, Optional
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status, Response
from sqlmodel import Session, select
from io import BytesIO

from app.database import get_session
from app.models import Insight, Farm, User, Activity
from app.schemas import InsightCreate, InsightRead, InsightUpdate
from app.utils.security import get_current_active_user
from app.utils.pdf_report import generate_farm_sustainability_report

router = APIRouter(prefix="/insights", tags=["insights"])


@router.post("", response_model=InsightRead, status_code=status.HTTP_201_CREATED)
def create_insight(
    insight_data: InsightCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Create a new farm insight
    """
    # Check if farm exists and user has access
    farm = db.get(Farm, insight_data.farm_id)
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )
    
    # Check if user has access to this farm
    if current_user.role != "admin" and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Create insight
    db_insight = Insight(**insight_data.dict())
    
    db.add(db_insight)
    db.commit()
    db.refresh(db_insight)
    
    return db_insight


@router.get("", response_model=List[InsightRead])
def get_insights(
    farm_id: Optional[int] = None,
    year: Optional[int] = None,
    week_number: Optional[int] = None,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get all insights with optional filtering
    """
    query = select(Insight)
    
    # Filter by farm_id if provided
    if farm_id:
        # Check if user has access to this farm
        farm = db.get(Farm, farm_id)
        if not farm:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Farm not found"
            )
        
        if current_user.role != "admin" and farm.owner_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        
        query = query.where(Insight.farm_id == farm_id)
    else:
        # If no farm_id provided, only show insights for farms the user has access to
        if current_user.role != "admin":
            # Get all farms owned by the user
            user_farms = db.exec(select(Farm).where(Farm.owner_id == current_user.id)).all()
            farm_ids = [farm.id for farm in user_farms]
            
            if farm_ids:
                query = query.where(Insight.farm_id.in_(farm_ids))
            else:
                # If user has no farms, return empty result
                return []
    
    # Filter by year if provided
    if year:
        query = query.where(Insight.year == year)
    
    # Filter by week_number if provided
    if week_number:
        query = query.where(Insight.week_number == week_number)
    
    # Execute query
    insights = db.exec(query).all()
    
    return insights


@router.get("/{insight_id}", response_model=InsightRead)
def get_insight(
    insight_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get a specific insight by ID
    """
    insight = db.get(Insight, insight_id)
    
    if not insight:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insight not found"
        )
    
    # Check if user has access to the farm this insight belongs to
    farm = db.get(Farm, insight.farm_id)
    if current_user.role != "admin" and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return insight


@router.put("/{insight_id}", response_model=InsightRead)
def update_insight(
    insight_id: int,
    insight_data: InsightUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Update an insight
    """
    insight = db.get(Insight, insight_id)
    
    if not insight:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insight not found"
        )
    
    # Check if user has access to the farm this insight belongs to
    farm = db.get(Farm, insight.farm_id)
    if current_user.role != "admin" and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Update insight data
    insight_data_dict = insight_data.dict(exclude_unset=True)
    for key, value in insight_data_dict.items():
        setattr(insight, key, value)
    
    db.add(insight)
    db.commit()
    db.refresh(insight)
    
    return insight


@router.delete("/{insight_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_insight(
    insight_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Delete an insight
    """
    insight = db.get(Insight, insight_id)
    
    if not insight:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insight not found"
        )
    
    # Check if user has access to the farm this insight belongs to
    farm = db.get(Farm, insight.farm_id)
    if current_user.role != "admin" and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    db.delete(insight)
    db.commit()


@router.get("/{insight_id}/pdf", status_code=status.HTTP_200_OK)
def generate_insight_pdf(
    insight_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Generate a PDF report for a specific insight
    """
    insight = db.get(Insight, insight_id)
    
    if not insight:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insight not found"
        )
    
    # Check if user has access to the farm this insight belongs to
    farm = db.get(Farm, insight.farm_id)
    if current_user.role != "admin" and farm.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Get recent activities for the farm
    activities = db.exec(
        select(Activity)
        .where(Activity.farm_id == farm.id)
        .order_by(Activity.date_performed.desc())
        .limit(10)
    ).all()
    
    # Generate PDF report
    pdf_buffer = generate_farm_sustainability_report(farm, insight, activities)
    
    # Return PDF as response
    return Response(
        content=pdf_buffer.getvalue(),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=farm_{farm.id}_report_{insight.year}_week_{insight.week_number}.pdf"
        }
    )