from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional

from ..database import get_session
from ..models import Badge, User
from ..schemas import BadgeCreate, BadgeRead, BadgeUpdate, PaginatedResponse
from ..utils.security import get_current_user
from ..utils.pagination import paginate

router = APIRouter(prefix="/badges", tags=["Badges"])

@router.post("", response_model=BadgeRead)
def create_badge(
    badge: BadgeCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Create a new badge (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can create badges"
        )
    
    db_badge = Badge.from_orm(badge)
    session.add(db_badge)
    session.commit()
    session.refresh(db_badge)
    return db_badge

@router.get("", response_model=PaginatedResponse[BadgeRead])
def get_badges(
    skip: int = 0,
    limit: int = 100,
    name: Optional[str] = None,
    session: Session = Depends(get_session)
):
    """Get all badges with optional filtering"""
    # Filtering logic can be added here if needed
    return paginate(session, Badge, page=1 + skip // limit, per_page=limit)

@router.get("/{badge_id}", response_model=BadgeRead)
def get_badge(
    badge_id: int,
    session: Session = Depends(get_session)
):
    """Get a badge by ID"""
    badge = session.get(Badge, badge_id)
    if not badge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Badge not found"
        )
    return badge

@router.put("/{badge_id}", response_model=BadgeRead)
def update_badge(
    badge_id: int,
    badge_update: BadgeUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Update a badge (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can update badges"
        )
    
    db_badge = session.get(Badge, badge_id)
    if not db_badge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Badge not found"
        )
    
    badge_data = badge_update.dict(exclude_unset=True)
    for key, value in badge_data.items():
        setattr(db_badge, key, value)
    
    session.add(db_badge)
    session.commit()
    session.refresh(db_badge)
    return db_badge

@router.delete("/{badge_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_badge(
    badge_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Delete a badge (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can delete badges"
        )
    
    badge = session.get(Badge, badge_id)
    if not badge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Badge not found"
        )
    
    session.delete(badge)
    session.commit()
    return None

@router.post("/{badge_id}/assign/{user_id}", response_model=BadgeRead)
def assign_badge_to_user(
    badge_id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Assign a badge to a user (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can assign badges"
        )
    
    badge = session.get(Badge, badge_id)
    if not badge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Badge not found"
        )
    
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Add user to badge's users
    if user not in badge.users:
        badge.users.append(user)
        session.add(badge)
        session.commit()
        session.refresh(badge)
    
    return badge