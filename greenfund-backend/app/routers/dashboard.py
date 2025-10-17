from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.database import get_session
from app.models import Farm, User, Badge, Insight
from app.utils.security import get_current_active_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("")
def get_dashboard(
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_active_user)
):
    # Get farms for user
    farms = db.exec(select(Farm).where(Farm.user_id == current_user.id)).all()
    # Get badges for user
    badges = db.exec(select(Badge).where(Badge.user_id == current_user.id)).all() if hasattr(Badge, 'user_id') else []
    # Get insights for user
    insights = db.exec(select(Insight).where(Insight.user_id == current_user.id)).all() if hasattr(Insight, 'user_id') else []
    # Recent activities placeholder
    recent_activities = []
    # Weekly emission placeholder
    weekly_emission = 0
    return {
        "farms": farms,
        "badges": badges,
        "insights": insights,
        "recentActivities": recent_activities,
        "weeklyEmission": weekly_emission,
    }
