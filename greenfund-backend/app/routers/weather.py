from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any
import os

from sqlmodel import Session, select

from app.database import get_session
from app.models import Farm, User
from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any
import os

from sqlmodel import Session, select

from app.database import get_session
from app.models import Farm, User
from app.auth import get_current_user
from app.services.weather_service import WeatherService


router = APIRouter(
    prefix="/weather",
    tags=["weather"],
    responses={404: {"description": "Not found"}}
)


# Read weather service configuration from environment (fallbacks handled inside service)
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
WEATHER_API_URL = os.getenv("WEATHER_API_URL")

weather_service = WeatherService(api_key=WEATHER_API_KEY, base_url=WEATHER_API_URL)


def _generate_recommendations(weather_data: Dict[str, Any]) -> Dict[str, Any]:
    """Generate farm-specific recommendations based on weather conditions"""
    recommendations = {
        "immediate_actions": [],
        "short_term_planning": [],
        "long_term_planning": []
    }

    alerts = weather_data.get("alerts", [])
    for alert in alerts:
        recommendations["immediate_actions"].extend(alert.get("recommendations", []))

    growing_conditions = weather_data.get("growing_conditions", {})
    temp_rec = growing_conditions.get("temperature_assessment", {}).get("recommendations", [])
    moisture_rec = growing_conditions.get("moisture_assessment", {}).get("recommendations", [])
    recommendations["short_term_planning"].extend(temp_rec)
    recommendations["short_term_planning"].extend(moisture_rec)

    if growing_conditions.get("drought_risk") == "high":
        recommendations["long_term_planning"].extend([
            "Develop drought management strategy",
            "Consider drought-resistant crop varieties",
            "Evaluate irrigation system efficiency"
        ])

    if growing_conditions.get("frost_risk") and growing_conditions.get("frost_risk") != "low":
        recommendations["long_term_planning"].extend([
            "Prepare frost protection measures",
            "Review crop frost tolerance",
            "Plan for potential frost damage mitigation"
        ])

    return recommendations


@router.get("/current/{farm_id}")
async def get_farm_weather(
    farm_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session)
) -> Dict[str, Any]:
    """
    Get comprehensive weather data for a specific farm
    """
    farm = db.exec(select(Farm).where(Farm.id == farm_id)).first()
    if not farm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

    # Ensure user has access to the farm
    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")

    weather_data = await weather_service.get_weather_data(latitude=farm.latitude, longitude=farm.longitude)
    return weather_data


@router.get("/forecast/{farm_id}")
async def get_farm_forecast(
    farm_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session)
) -> Dict[str, Any]:
    """
    Get 7-day weather forecast for a specific farm
    """
    farm = db.exec(select(Farm).where(Farm.id == farm_id)).first()
    if not farm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")

    weather_data = await weather_service.get_weather_data(latitude=farm.latitude, longitude=farm.longitude)

    return {
        "farm_id": farm_id,
        "farm_name": farm.name,
        "location": {"latitude": farm.latitude, "longitude": farm.longitude},
        "forecast": weather_data.get("forecast"),
        "alerts": weather_data.get("alerts"),
    }


@router.get("/agricultural-conditions/{farm_id}")
async def get_agricultural_conditions(
    farm_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session)
) -> Dict[str, Any]:
    """
    Get detailed agricultural weather conditions and recommendations for a farm
    """
    farm = db.exec(select(Farm).where(Farm.id == farm_id)).first()
    if not farm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")

    weather_data = await weather_service.get_weather_data(latitude=farm.latitude, longitude=farm.longitude)

    return {
        "farm_id": farm_id,
        "farm_name": farm.name,
        "location": {"latitude": farm.latitude, "longitude": farm.longitude},
        "current_conditions": weather_data.get("current_conditions"),
        "growing_conditions": weather_data.get("growing_conditions"),
        "agricultural_metrics": weather_data.get("agricultural_metrics"),
        "recommendations": _generate_recommendations(weather_data),
    }


@router.get("/historical/{farm_id}")
async def get_historical_weather(
    farm_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session)
) -> Dict[str, Any]:
    """
    Get historical weather analysis for a farm
    """
    farm = db.exec(select(Farm).where(Farm.id == farm_id)).first()
    if not farm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

    if current_user.role != "admin" and farm.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")

    weather_data = await weather_service.get_weather_data(latitude=farm.latitude, longitude=farm.longitude)

    return {
        "farm_id": farm_id,
        "farm_name": farm.name,
        "location": {"latitude": farm.latitude, "longitude": farm.longitude},
        "historical_patterns": weather_data.get("historical_patterns"),
    }