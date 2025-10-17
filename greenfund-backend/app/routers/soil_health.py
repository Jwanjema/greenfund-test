from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any
from ..services.soil_health_service import SoilHealthService
from ..auth import get_current_user
from ..models import User

router = APIRouter(
    prefix="/soil-health",
    tags=["soil-health"],
    responses={404: {"description": "Not found"}}
)

soil_health_service = SoilHealthService()

@router.get("/map/{farm_id}")
async def get_soil_health_map(
    farm_id: int,
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    """Get interactive soil health map data"""
    # Verify farm ownership
    farm = await current_user.farms.filter(id=farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )

    return await soil_health_service.generate_soil_health_map(farm_id)

@router.get("/trends/{farm_id}")
async def get_soil_trends(
    farm_id: int,
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    """Get soil health trend analysis"""
    farm = await current_user.farms.filter(id=farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )

    return await soil_health_service.analyze_soil_trends(farm_id)

@router.get("/comparison/{farm_id}")
async def get_regional_comparison(
    farm_id: int,
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    """Get comparison with regional soil health averages"""
    farm = await current_user.farms.filter(id=farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )

    return await soil_health_service.get_regional_comparison(farm_id)

@router.get("/recommendations/{farm_id}")
async def get_soil_recommendations(
    farm_id: int,
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    """Get soil health improvement recommendations"""
    farm = await current_user.farms.filter(id=farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )

    # Get soil data first
    soil_data = await soil_health_service.analyze_soil_trends(farm_id)
    
    # Generate recommendations based on the data
    recommendations = soil_health_service.generate_recommendations(soil_data)
    
    return {
        "recommendations": recommendations,
        "soil_data": soil_data
    }