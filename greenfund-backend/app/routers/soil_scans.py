from typing import Any, List, Optional
from datetime import date

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlmodel import Session, select

from app.database import get_session
from app.models import SoilScan, Farm, User
from app.schemas import SoilScanCreate, SoilScanRead, SoilScanUpdate
from app.utils.security import get_current_active_user
from app.services.ai_service import AIService

router = APIRouter(prefix="/soil-scans", tags=["soil-scans"])


@router.post("", response_model=SoilScanRead, status_code=status.HTTP_201_CREATED)
async def create_soil_scan(
    soil_scan_data: SoilScanCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user),
    image: Optional[UploadFile] = File(None)
) -> Any:
    """
    Create a new soil scan
    """
    # Check if farm exists and user has access
    farm = db.get(Farm, soil_scan_data.farm_id)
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
    
    # If image is provided, analyze it with AI
    if image:
        try:
            image_data = await image.read()
            analysis = AIService.analyze_soil_image(image_data)
            
            # Update soil scan data with AI analysis
            if "soil_type" in analysis and analysis["soil_type"] != "Unknown":
                soil_scan_data.soil_type = analysis["soil_type"]
            
            if "organic_content" in analysis and analysis["organic_content"] != "Unknown":
                soil_scan_data.organic_content = analysis["organic_content"]
            
            if "ph_level" in analysis and analysis["ph_level"] != "Unknown":
                soil_scan_data.ph_level = analysis["ph_level"]
            
            # Store raw analysis in notes
            if "raw_analysis" in analysis:
                soil_scan_data.notes = analysis["raw_analysis"]
        except Exception as e:
            # Continue without AI analysis if it fails
            pass
    
    # Create soil scan
    db_soil_scan = SoilScan(**soil_scan_data.dict())
    
    db.add(db_soil_scan)
    db.commit()
    db.refresh(db_soil_scan)
    
    return db_soil_scan


@router.get("", response_model=List[SoilScanRead])
def get_soil_scans(
    farm_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get all soil scans with optional filtering
    """
    query = select(SoilScan)
    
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
        
        query = query.where(SoilScan.farm_id == farm_id)
    else:
        # If no farm_id provided, only show soil scans for farms the user has access to
        if current_user.role != "admin":
            # Get all farms owned by the user
            user_farms = db.exec(select(Farm).where(Farm.user_id == current_user.id)).all()
            farm_ids = [farm.id for farm in user_farms]
            
            if farm_ids:
                query = query.where(SoilScan.farm_id.in_(farm_ids))
            else:
                # If user has no farms, return empty result
                return []
    
    # Filter by date range if provided
    if start_date:
        query = query.where(SoilScan.scan_date >= start_date)
    
    if end_date:
        query = query.where(SoilScan.scan_date <= end_date)
    
    # Execute query
    soil_scans = db.exec(query).all()
    
    return soil_scans


@router.get("/{soil_scan_id}", response_model=SoilScanRead)
def get_soil_scan(
    soil_scan_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Get a specific soil scan by ID
    """
    soil_scan = db.get(SoilScan, soil_scan_id)
    
    if not soil_scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Soil scan not found"
        )
    
    # Check if user has access to the farm this soil scan belongs to
    farm = db.get(Farm, soil_scan.farm_id)
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return soil_scan


@router.put("/{soil_scan_id}", response_model=SoilScanRead)
def update_soil_scan(
    soil_scan_id: int,
    soil_scan_data: SoilScanUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Update a soil scan
    """
    soil_scan = db.get(SoilScan, soil_scan_id)
    
    if not soil_scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Soil scan not found"
        )
    
    # Check if user has access to the farm this soil scan belongs to
    farm = db.get(Farm, soil_scan.farm_id)
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Update soil scan data
    soil_scan_data_dict = soil_scan_data.dict(exclude_unset=True)
    for key, value in soil_scan_data_dict.items():
        setattr(soil_scan, key, value)
    
    db.add(soil_scan)
    db.commit()
    db.refresh(soil_scan)
    
    return soil_scan


@router.delete("/{soil_scan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_soil_scan(
    soil_scan_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Delete a soil scan
    """
    soil_scan = db.get(SoilScan, soil_scan_id)
    
    if not soil_scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Soil scan not found"
        )
    
    # Check if user has access to the farm this soil scan belongs to
    farm = db.get(Farm, soil_scan.farm_id)
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    db.delete(soil_scan)
    db.commit()