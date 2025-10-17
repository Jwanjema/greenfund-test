from typing import Any, Dict
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlmodel import Session

from app.database import get_session
from app.models import Farm, User
from app.utils.security import get_current_active_user

router = APIRouter(prefix="/crop_recommendation", tags=["crop-recommendation"])


@router.get("")
def recommend_crops(farm_id: int = Query(..., description="Farm ID to base recommendations on"), db: Session = Depends(get_session), current_user: User = Depends(get_current_active_user)) -> Dict[str, Any]:
    farm = db.get(Farm, farm_id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")

    # Very small deterministic recommendation stub for tests
    recommendations = ["Maize", "Beans"] if farm.size_hectares and farm.size_hectares > 1 else ["Herbs"]

    return {"recommended_crops": recommendations}
